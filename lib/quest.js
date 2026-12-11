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
// Listings in the chosen compass regions: page through the filtered set and keep matching districts.
async function poolInRegions(filters, regions) {
  const map = await regionMap(), out = [];
  for (let off = 0; off < 300; off += 100) {
    const page = await pool(filters, 100, off);
    out.push(...page.filter((l) => regions.includes(map[(l.district || '').trim()])));
    if (page.length < 100) break;
  }
  return out;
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

// Soft preferences ("vibes") only re-rank; they never exclude.
function score(l, a) {
  let s = 50;
  const why = [];
  if (l.price_verdict === 'below_market') { s += 14; why.push(`قیمت از میانگین بازار ${l.price_verdict_pct ? Math.abs(Math.round(l.price_verdict_pct)) + '٪ ' : ''}پایین‌تر است`); }
  else if (l.price_verdict === 'above_market') s -= 8;
  if (a.max_price && price(l) && price(l) <= a.max_price) {
    const left = Math.round((1 - price(l) / a.max_price) * 100);
    if (left >= 5) { s += 6; why.push(`${left}٪ زیر سقف بودجه‌ی شماست`); }
  }
  if (a.district && l.district === a.district) { s += 8; why.push(`در ${l.district}`); }
  const v = new Set(a.vibes || []);
  if (v.has('new') && l.year_built && l.year_built >= NEW_BUILD_YEAR) { s += 10; why.push(`نوساز (${l.year_built})`); }
  if (v.has('comfort') && l.has_elevator && l.has_parking) { s += 9; why.push('آسانسور و پارکینگ دارد'); }
  if (v.has('quiet') && l.has_balcony) { s += 7; why.push('بالکن دارد'); }
  if (v.has('spacious') && l.area_m2 && l.area_m2 >= (a.min_area || 0) + 15) { s += 8; why.push(`جادار، ${l.area_m2} متر`); }
  if (v.has('luxury') && (l.has_pool || l.has_sauna || l.has_jacuzzi)) { s += 10; why.push('امکانات لوکس (استخر/سونا/جکوزی)'); }
  if (v.has('budget') && l.price_verdict === 'below_market') s += 6;
  if (l.images?.length > 2 || l.image_url) s += 3;
  if (!why.length && l.area_m2) why.push(`${l.area_m2} متر${l.rooms ? '، ' + l.rooms + ' خواب' : ''}`);
  return { s: Math.min(99, Math.max(40, Math.round(s))), why: why.slice(0, 3) };
}

export async function runQuest(raw) {
  const filters = sanitizeFilters(raw.filters || {});
  const a = { ...filters, vibes: Array.isArray(raw.vibes) ? raw.vibes.slice(0, 5) : [] };
  const districts = Array.isArray(raw.districts) ? raw.districts.slice(0, 3) : [];
  const regions = Array.isArray(raw.regions) ? raw.regions.slice(0, 4) : [];
  const steps = [];
  const attempts = [
    { note: null, f: filters },
    { note: 'آمینیتی‌ها را کمی منعطف کردم', f: { ...filters, amenities: undefined } },
    { note: 'محدودیت متراژ و خواب را کمی نرم کردم', f: { ...filters, amenities: undefined, min_area: undefined, min_rooms: undefined, rooms: undefined } },
  ];
  let items = [], relaxNote = null;
  for (const at of attempts) {
    const lists = districts.length
      ? await Promise.all(districts.map((d) => pool({ ...at.f, district: d }, 25)))
      : regions.length ? [await poolInRegions(at.f, regions)] : [await pool(at.f, 40)];
    const seen = new Set();
    items = lists.flat().filter((l) => (seen.has(l.token) ? false : seen.add(l.token)));
    steps.push({ n: items.length });
    if (items.length >= 5) { relaxNote = at.note; break; }
  }
  await regionMap();
  const ranked = items
    .map((l) => { const { s, why } = score(l, { ...a, district: districts.includes(l.district) ? l.district : a.district }); return { l, s, why }; })
    .sort((x, y) => y.s - x.s)
    .slice(0, 10)
    .map(({ l, s, why }, i) => {
      // Real position if we have one; otherwise the district centre, nudged so pins don't stack.
      const c = coordCache.raw[(l.district || '').trim()];
      const exact = l.lat != null && l.lng != null;
      const lat = exact ? l.lat : c ? c[0] + Math.sin(i * 2.4) * 0.0035 : null;
      const lng = exact ? l.lng : c ? c[1] + Math.cos(i * 2.4) * 0.0045 : null;
      return { ...snapshot(l), lat, lng, approxPos: !exact && lat != null, match: s, why, url: l.url || null };
    });
  const sources = {};
  for (const r of ranked) sources[r.source || 'divar'] = (sources[r.source || 'divar'] || 0) + 1;
  return { items: ranked, relaxNote, considered: items.length, sources, summary: await summarize(ranked, a) };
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
  if (t) return t;
  const best = items[0];
  return `بهترین انطباق ${best.match}٪ است${best.district ? `، در ${best.district}` : ''}. گزینه‌ها را از بهترین به ضعیف‌تر مرتب کرده‌ام.`;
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
