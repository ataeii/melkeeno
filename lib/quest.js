// Server helpers for the guided house search ("خانه‌یار کاوشگر"): pool -> score -> top 10 with reasons.
import { sanitizeFilters } from '@/lib/savedSearch';
import { snapshot } from '@/lib/agent';
import { districtRegions } from '@/lib/tehranRegions';
import { reportLLMFailure } from '@/lib/llmAlert';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const LLM_URL = process.env.GAPGPT_BASE_URL || 'https://api.gapgpt.app/v1';
const LLM_MODEL = process.env.GAPGPT_MODEL || 'gpt-4o-mini';

let coordCache = { at: 0, map: {}, raw: {} };
async function regionMap() {
  if (Date.now() - coordCache.at < 3600e3 && Object.keys(coordCache.map).length) return coordCache.map;
  try { const raw = await (await fetch(`${API}/api/district-coords`, { cache: 'no-store' })).json(); coordCache = { at: Date.now(), map: districtRegions(raw), raw }; } catch {}
  return coordCache.map;
}
async function pool(filters, limit = 40, offset = 0) {
  const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''));
  const qs = new URLSearchParams({ ...clean, sort: clean.listing_type === 'short_term' ? 'price_asc' : 'discount', limit: String(limit), offset: String(offset) });
  const res = await fetch(`${API}/api/listings-page?${qs}`, { cache: 'no-store' });
  if (!res.ok) return [];
  const items = await res.json();
  return Array.isArray(items) ? items : [];
}

const price = (l) => l.price || l.rent || 0;
const NEW_BUILD_YEAR = 1398; // Solar Hijri
const fa = (n) => Number(n).toLocaleString('fa-IR');
const money = (n) => (n >= 1e9 ? `${fa(+(n / 1e9).toFixed(1))} میلیارد` : `${fa(Math.round(n / 1e6))} میلیون`);
const AMENITY_FIELD = { parking: 'has_parking', elevator: 'has_elevator', warehouse: 'has_warehouse', balcony: 'has_balcony' };
const AMENITY_LABEL = { parking: 'پارکینگ', elevator: 'آسانسور', warehouse: 'انباری', balcony: 'بالکن' };
const RING = ['east', 'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast'];
const adjacent = (x, y) => x === y || x === 'center' || y === 'center' || [1, 7].includes(Math.abs(RING.indexOf(x) - RING.indexOf(y)) % 8);

export const PREF_DEFAULT = { priceFactor: 1, minArea: null, excludeDistricts: [], likeDistricts: [], mustAmenities: [], likeAmenities: [], likeArea: null, likePrice: null, vibesAdd: [], words: [] };

// Every listing gets a closeness score; nothing is filtered out, so the ten closest always show.
// Weights add up to 100: budget 25, deposit 12, rooms 15, area-of-city 18, must-haves 10, value 8, vibes 12.
function fit(l, c, prefs, rmap) {
  const gaps = [], why = [];
  let s = 0;
  const p = price(l), cap = c.max_price ? c.max_price * (prefs.priceFactor || 1) : null;
  if (!cap) s += 25;
  else if (!p) s += 10;
  else if (p <= cap) { s += 25; const left = Math.round((1 - p / cap) * 100); if (left >= 8) why.push(`${fa(left)}٪ زیر سقف بودجه‌ی شماست`); }
  else { const over = (p - cap) / cap; s += 25 * Math.max(0, 1 - over / 0.5); gaps.push(`${fa(Math.round(over * 100))}٪ بالاتر از بودجه`); }

  if (l.listing_type === 'rent' && c.max_deposit) {
    const d = l.deposit;
    if (d == null) s += 6;
    else if (d <= c.max_deposit) { s += 12; why.push('رهن در محدوده‌ی شماست'); }
    else { const over = (d - c.max_deposit) / c.max_deposit; s += 12 * Math.max(0, 1 - over / 0.6); gaps.push(`رهن ${money(d - c.max_deposit)} بیشتر از سقف`); }
  } else s += 12;

  const minRooms = c.min_rooms;
  if (!minRooms) s += 15;
  else if (l.rooms == null) s += 7;
  else if (l.rooms >= minRooms) { s += 15; why.push(`${fa(l.rooms)} خواب`); }
  else { s += 15 * Math.max(0, 1 - (minRooms - l.rooms) / minRooms); gaps.push(`${fa(minRooms - l.rooms)} خواب کمتر`); }

  const reg = rmap[(l.district || '').trim()];
  if (!c.regions?.length) s += 18;
  else if (!reg) s += 5;
  else if (c.regions.includes(reg)) { s += 18; why.push(`در ${l.district}`); }
  else if (c.regions.some((r) => adjacent(r, reg))) { s += 9; gaps.push('در ناحیه‌ی همجوار'); }
  else gaps.push('خارج از ناحیه‌ی انتخابی');

  const must = [...new Set([...(c.amenities || []), ...(prefs.mustAmenities || [])])];
  if (!must.length) s += 10;
  else {
    const missing = must.filter((m) => !l[AMENITY_FIELD[m]]);
    s += 10 * (1 - missing.length / must.length);
    missing.forEach((m) => gaps.push(`${AMENITY_LABEL[m]} ندارد`));
    if (!missing.length) why.push('همه‌ی امکانات خواسته‌شده را دارد');
  }

  if (l.price_verdict === 'below_market') { s += 8; why.push(`قیمت از میانگین بازار ${l.price_verdict_pct ? fa(Math.abs(Math.round(l.price_verdict_pct))) + '٪ ' : ''}پایین‌تر است`); }
  else if (l.price_verdict === 'fair') s += 4;

  const v = new Set([...(c.vibes || []), ...(prefs.vibesAdd || [])]);
  if (!v.size) s += 12;
  else {
    let h = 0;
    if (v.has('new') && l.year_built >= NEW_BUILD_YEAR) { h++; why.push(`نوساز (${l.year_built})`); }
    if (v.has('comfort') && l.has_elevator && l.has_parking) { h++; why.push('آسانسور و پارکینگ دارد'); }
    if (v.has('quiet') && l.has_balcony) { h++; why.push('بالکن دارد'); }
    if (v.has('spacious') && l.area_m2 >= 90) { h++; why.push(`جادار، ${fa(l.area_m2)} متر`); }
    if (v.has('luxury') && (l.has_pool || l.has_sauna || l.has_jacuzzi)) { h++; why.push('امکانات لوکس'); }
    if (v.has('budget') && l.price_verdict === 'below_market') h++;
    s += 12 * Math.min(1, h / Math.max(1, Math.min(2, v.size)));
  }

  // What the user told us through saves / rejects.
  let adj = 0;
  if (prefs.excludeDistricts?.includes(l.district)) { adj -= 25; }
  if (prefs.likeDistricts?.includes(l.district)) { adj += 6; why.push('مثل ملک‌هایی که پسندیدی'); }
  if (prefs.minArea && l.area_m2 && l.area_m2 < prefs.minArea) adj -= 12;
  if (prefs.likeArea && l.area_m2 && Math.abs(l.area_m2 - prefs.likeArea) / prefs.likeArea < 0.15) adj += 4;
  if (prefs.likePrice && p && Math.abs(p - prefs.likePrice) / prefs.likePrice < 0.15) adj += 4;
  for (const am of prefs.likeAmenities || []) if (l[AMENITY_FIELD[am]]) adj += 2;
  const text = `${l.title || ''} ${l.description || ''}`;
  if ((prefs.words || []).some((w) => w && text.includes(w))) { adj += 6; why.push('با توضیح تو هم‌خوانی دارد'); }
  s += adj;

  return { score: Math.min(99, Math.max(30, Math.round(s))), exact: gaps.length === 0, gaps, why };
}

const poolCache = new Map(); // listing_type -> { at, rows }
async function poolAll(type) {
  const hit = poolCache.get(type);
  if (hit && Date.now() - hit.at < 60e3) return hit.rows;
  const rows = [];
  for (let off = 0; off < 400; off += 100) {
    const page = await pool({ listing_type: type }, 100, off);
    rows.push(...page);
    if (page.length < 100) break;
  }
  poolCache.set(type, { at: Date.now(), rows });
  return rows;
}

export function rank(rows, raw, rmap, coords) {
  const c = {
    ...sanitizeFilters(raw.filters || {}),
    max_deposit: Number(raw.criteria?.max_deposit) || null,
    regions: Array.isArray(raw.regions) ? raw.regions.slice(0, 4) : [],
    vibes: Array.isArray(raw.vibes) ? raw.vibes.slice(0, 5) : [],
  };
  c.amenities = c.amenities ? c.amenities.split(',') : [];
  if (raw.districts?.length) c.regions = [...new Set([...c.regions, ...raw.districts.map((d) => rmap[d]).filter(Boolean)])];
  const prefs = { ...PREF_DEFAULT, ...(raw.prefs || {}) };
  const skip = new Set(raw.excludeTokens || []);
  const scored = rows.filter((l) => !skip.has(l.token)).map((l) => ({ l, ...fit(l, c, prefs, rmap) })).sort((x, y) => y.score - x.score);
  const out = scored.map(({ l, score, exact, gaps, why }, i) => {
    const cc = coords[(l.district || '').trim()];
    const hasPos = l.lat != null && l.lng != null;
    const lat = hasPos ? l.lat : cc ? cc[0] + Math.sin(i * 2.4) * 0.0035 : null;
    const lng = hasPos ? l.lng : cc ? cc[1] + Math.cos(i * 2.4) * 0.0045 : null;
    const w = why.length ? why : l.area_m2 ? [`${fa(l.area_m2)} متر${l.rooms ? '، ' + fa(l.rooms) + ' خواب' : ''}`] : [];
    return { ...snapshot(l), lat, lng, approxPos: !hasPos && lat != null, match: score, exact, gaps: gaps.slice(0, 3), why: w.slice(0, 3), url: l.url || null };
  });
  return { c, prefs, out, exactCount: scored.filter((x) => x.exact).length, considered: scored.length };
}

// Listing photos (Divar especially) expire. Confirm the first photo still loads, so cards that can show a
// picture rank above ones that cannot. Results are cached for 6 hours; a slow check counts as "unknown".
const photoCache = new Map();
async function photoAlive(u) {
  const hit = photoCache.get(u);
  if (hit && Date.now() - hit.at < 6 * 3600e3) return hit.ok;
  let ok = null;
  try {
    const r = await fetch(u, { method: 'HEAD', signal: AbortSignal.timeout(2500), cache: 'no-store' });
    ok = r.ok;
  } catch { return null; }
  if (photoCache.size > 3000) photoCache.clear();
  photoCache.set(u, { ok, at: Date.now() });
  return ok;
}
export async function preferPictures(out, depth = 45) {
  const head = out.slice(0, depth), rest = out.slice(depth);
  const alive = await Promise.all(head.map((x) => (x.images?.[0] ? photoAlive(x.images[0]) : false)));
  head.forEach((x, i) => {
    x.hasPhoto = alive[i] !== false && !!x.images?.[0];
    if (alive[i] === false) x.images = []; // dead links: do not ship them to the browser
  });
  const adj = (x) => x.match + (x.hasPhoto ? 12 : -4);
  return [...head.map((x, i) => ({ x, i })).sort((a, b) => adj(b.x) - adj(a.x) || a.i - b.i).map((o) => o.x), ...rest];
}

export async function runQuest(raw, { summary = true, limit = 10 } = {}) {
  const type = ['buy', 'rent', 'short_term'].includes(raw.filters?.listing_type) ? raw.filters.listing_type : 'buy';
  const rows = await poolAll(type);
  await regionMap();
  const r = rank(rows, { ...raw, filters: { ...raw.filters, listing_type: type } }, coordCache.map, coordCache.raw);
  r.out = await preferPictures(r.out);
  const items = r.out.slice(0, limit);
  const sources = {};
  for (const x of items) sources[x.source || 'divar'] = (sources[x.source || 'divar'] || 0) + 1;
  return {
    items, reserve: r.out.slice(limit, limit + 15), exactCount: r.exactCount, considered: r.considered, sources,
    closest: r.exactCount < Math.min(limit, items.length),
    summary: summary ? await summarize(items, { ...r.c, exactCount: r.exactCount }) : null,
  };
}

// Learn from one save/reject (+ optional reason). Pure: returns new prefs.
export function learn(prefs0, l, action, reason) {
  const p = { ...PREF_DEFAULT, ...prefs0 };
  const add = (k, v) => { if (v && !p[k].includes(v)) p[k] = [...p[k], v]; };
  if (action === 'reject') {
    if (reason === 'expensive') p.priceFactor = Math.max(0.6, +(p.priceFactor * 0.9).toFixed(2));
    if (reason === 'small' && l.area_m2) p.minArea = Math.max(p.minArea || 0, l.area_m2 + 8);
    if (reason === 'area') add('excludeDistricts', l.district);
    if (reason === 'parking') add('mustAmenities', 'parking');
    if (reason === 'elevator') add('mustAmenities', 'elevator');
    if (reason === 'old') add('vibesAdd', 'new');
  } else if (action === 'save') {
    if (!reason || reason === 'location') add('likeDistricts', l.district);
    if (!reason || reason === 'size') p.likeArea = l.area_m2 || p.likeArea;
    if (!reason || reason === 'price') p.likePrice = price(l) || p.likePrice;
    if (!reason || reason === 'features') for (const [k, f] of Object.entries(AMENITY_FIELD)) if (l[f]) add('likeAmenities', k);
  }
  return p;
}

async function llm(messages, max = 300) {
  if (!process.env.GAPGPT_API_KEY) return null;
  try {
    const res = await fetch(`${LLM_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GAPGPT_API_KEY}` },
      body: JSON.stringify({ model: LLM_MODEL, messages, temperature: 0.4, max_tokens: max }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) { await reportLLMFailure(res.status, await res.text().catch(() => ''), 'quest'); return null; }
    return (await res.json()).choices?.[0]?.message?.content?.trim() || null;
  } catch { return null; }
}

// One friendly paragraph in the agent's voice; falls back to a data-only sentence.
async function summarize(items, a) {
  if (!items.length) return null;
  const facts = items.slice(0, 5).map((l, i) => `${i + 1}) ${l.district || '؟'}، ${l.area_m2 || '؟'} متر، ${l.rooms ?? '؟'} خواب، قیمت ${l.price || l.rent || '؟'} تومان، ${l.price_verdict || ''}`).join('\n');
  const t = await llm([
    { role: 'system', content: 'تو «خانه‌یار»، دستیار گرم و کوتاه‌گوی جستجوی خانه هستی. فقط با اتکا به داده‌های داده‌شده، در ۲ تا ۳ جمله‌ی فارسی بگو بهترین گزینه‌ها چه ویژگی مشترکی دارند و کدام یکی را اول ببیند و چرا. هیچ عدد یا ملک جدیدی نساز.' },
    { role: 'user', content: `ترجیح‌ها: ${JSON.stringify(a)}\nگزینه‌های برتر:\n${facts}` },
  ]);
  return t; // null without an LLM: the cards already say everything
}

// Free text -> filter hints (q / district), best effort.
export async function parseNote(text, districts) {
  const out = await llm([
    { role: 'system', content: `از متن کاربر فقط کلیدواژه‌های جستجو را بیرون بکش. خروجی JSON: {"q":"حداکثر دو کلمه‌ی مهم مثل نوساز یا ویو","district":""}. district باید دقیقاً یکی از این‌ها باشد یا خالی: ${districts.slice(0, 400).join('، ')}` },
    { role: 'user', content: text.slice(0, 300) },
  ], 120);
  try { const j = JSON.parse(out.replace(/^```json|```$/g, '')); return { q: String(j.q || '').slice(0, 60), district: districts.includes(j.district) ? j.district : '' }; }
  catch { return { q: text.slice(0, 40), district: '' }; }
}
