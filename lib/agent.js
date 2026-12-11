// Server-only helpers for the AI house-finding agent.
import AgentSession from '@/models/AgentSession';
import User from '@/models/User';
import { sanitizeFilters } from '@/lib/savedSearch';
import { reportLLMFailure } from '@/lib/llmAlert';

// Free trial: AGENT_TRIAL_DAYS from the user's first search, then blocked until
// they pay by card transfer and the admin activates them (/admin/users).
export const AGENT_TRIAL_DAYS = 3;
export const AGENT_CARD = { number: '6219861810410752', bank: 'بانک سامان (بلو)', owner: 'محمد هادی عطائی' };
export const AGENT_PRICE_TOMAN = 100000;
export const AGENT_DAYS = 30;
export const SHORTLIST_SIZE = 10;
export const MAX_USER_MESSAGES = 14; // per inquiry -- guards the paid LLM call

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const LLM_URL = process.env.GAPGPT_BASE_URL || 'https://api.gapgpt.app/v1';
const LLM_MODEL = process.env.GAPGPT_MODEL || 'gpt-4o-mini';

export async function agentAccess(userId) {
  const [user, used, first] = await Promise.all([
    User.findById(userId).select('agentPaidUntil').lean(),
    AgentSession.countDocuments({ userId }),
    AgentSession.findOne({ userId }).sort({ createdAt: 1 }).select('createdAt').lean(),
  ]);
  const now = new Date();
  const paid = !!user?.agentPaidUntil && user.agentPaidUntil > now;
  // The trial clock starts at the first search; before that the full trial is ahead.
  const trialEnds = first ? new Date(first.createdAt.getTime() + AGENT_TRIAL_DAYS * 86400000) : null;
  const trialActive = !trialEnds || trialEnds > now;
  return {
    paid,
    paidUntil: user?.agentPaidUntil || null,
    used,
    trialEnds,
    trialActive,
    trialDays: AGENT_TRIAL_DAYS,
    allowed: paid || trialActive,
  };
}

// District names the scraper uses (cached) so the model can pick exact ones.
let districtCache = { at: 0, list: [] };
export async function knownDistricts() {
  if (Date.now() - districtCache.at < 10 * 60 * 1000 && districtCache.list.length) return districtCache.list;
  try {
    const res = await fetch(`${API}/api/meta`, { cache: 'no-store' });
    const data = await res.json();
    const list = (data.districts || []).filter((d) => d && !/[A-Za-z]/.test(d)).map((d) => d.trim());
    districtCache = { at: Date.now(), list };
  } catch {}
  return districtCache.list;
}

const HOUSING_WORDS = /خونه|خانه|آپارتمان|آپارتمون|ملک|اجاره|رهن|خرید|فروش|ویلا|زمین|واحد|خواب/;

const SYSTEM = (districts) => `تو «خانه‌یار» هستی؛ دستیار هوش مصنوعی خانه‌داده برای جستجوی ملک در تهران.
کار تو فقط این است: از متن کاربر فیلترهای جستجو را استخراج کنی. هرگز سؤال نپرس و چیزی از کاربر نخواه.
قوانین:
- آگهی، قیمت یا مشخصاتی از خودت نساز؛ آگهی‌ها را سیستم پیدا می‌کند.
- اگر پیام کاربر هر نوع درخواست یا توصیفی درباره‌ی خانه/آپارتمان/ملک دارد (حتی مبهم)، ready را true کن و هرچه می‌توانی فیلتر بساز. فقط اگر پیام اصلاً به ملک مربوط نیست (مثلاً سلام خالی یا موضوع دیگر). مثلاً «یه خونه‌ی خوب می‌خوام» درخواست ملک است و ready=true ready=false بگذار و در reply مؤدبانه بگو که برای شروع بنویسد چه خانه‌ای می‌خواهد.
- listing_type یکی از buy (خرید/فروش)، rent (اجاره/رهن) یا short_term (اجاره کوتاه‌مدت/روزانه/مسافرتی) است. اگر از متن معلوم نیست، دقیقاً null بگذار؛ حدس نزن.
- قیمت‌ها به تومان‌اند. برای خرید max_price قیمت کل خانه است، برای اجاره سقف اجاره‌ی ماهانه. «۳ میلیارد» = 3000000000 ؛ «۲۰ میلیون» = 20000000.
- district باید دقیقاً یکی از این نام‌ها باشد (وگرنه خالی بگذار و نام محله را در q بنویس): ${districts.join('، ')}
- اگر محله‌ای گفته شد (حتی به شکل «نزدیک X» یا «اطراف X») و در فهرست بالا هست، district را همان بگذار.
- در q فقط کلیدواژه‌های مهم دیگر (مثل «نوساز»، «بازسازی‌شده»، «ویو») بنویس، نه محله و نه تعداد خواب.
- reply یک جمله‌ی کوتاه فارسی است که می‌گوید چه چیزی را فهمیدی (مثلاً «آپارتمان ۲ خوابه در پونک تا ۵ میلیارد»). بدون سؤال.
خروجی همیشه فقط یک JSON با این قالب باشد:
{"reply":"...","ready":true,"filters":{"listing_type":null,"district":"","rooms":null,"min_rooms":null,"min_area":null,"min_price":null,"max_price":null,"amenities":"","q":""}}
amenities فقط از این کلیدها و جداشده با ویرگول: parking,elevator,warehouse,balcony,furnished,pool,jacuzzi,sauna`;

async function callLLM(messages) {
  const res = await fetch(`${LLM_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GAPGPT_API_KEY}` },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 500,
    }),
    signal: AbortSignal.timeout(40000),
  });
  if (!res.ok) { await reportLLMFailure(res.status, await res.text().catch(() => ''), 'agent'); throw new Error(`llm ${res.status}`); }
  const data = await res.json();
  return JSON.parse(data.choices?.[0]?.message?.content || '{}');
}

// One agent turn: returns { reply, ready, filters }.
export async function agentTurn(history) {
  const districts = await knownDistricts();
  const recent = history.slice(-12).map((m) => ({ role: m.role, content: m.content }));
  const out = await callLLM([{ role: 'system', content: SYSTEM(districts) }, ...recent]);
  const f = out.filters || {};
  if (f.district && !districts.includes(String(f.district).trim())) {
    f.q = [f.q, f.district].filter(Boolean).join(' ');
    f.district = '';
  }
  const rawType = ['buy', 'rent', 'short_term'].includes(f.listing_type) ? f.listing_type : null;
  const lastMsg = history[history.length - 1]?.content || '';
  const forcedReady = !out.ready && HOUSING_WORDS.test(lastMsg);
  return {
    reply: forcedReady
      ? 'بر اساس درخواستتان بهترین گزینه‌ها را انتخاب کردم.'
      : String(out.reply || '').slice(0, 800) || 'برای شروع بنویسید چه خانه‌ای می‌خواهید.',
    ready: !!out.ready || forcedReady,
    // null when the text did not say rent / buy / short-term: the one thing we ask.
    listingType: rawType,
    filters: sanitizeFilters(f),
  };
}

// Shortlist: best value first, relaxing the softest constraints if nothing matches.
export async function buildShortlist(filters) {
  const attempts = [filters];
  if (filters.q) attempts.push({ ...filters, q: undefined });
  if (filters.amenities) attempts.push({ ...attempts[attempts.length - 1], amenities: undefined });
  for (const f of attempts) {
    const clean = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined));
    const qs = new URLSearchParams({
      ...clean,
      sort: clean.listing_type === 'short_term' ? 'price_asc' : 'discount',
      limit: String(SHORTLIST_SIZE),
    });
    const res = await fetch(`${API}/api/listings-page?${qs}`, { cache: 'no-store' });
    if (!res.ok) continue;
    const items = await res.json();
    if (Array.isArray(items) && items.length) {
      return { items: items.map(snapshot), relaxed: f !== filters };
    }
  }
  return { items: [], relaxed: false };
}

export function snapshot(l) {
  let images = [];
  try {
    images = JSON.parse(l.images || '[]').slice(0, 12);
  } catch {}
  if (!images.length && l.image_url) images = [l.image_url];
  return {
    token: l.token,
    lat: l.lat,
    lng: l.lng,
    image_url: l.image_url,
    title: l.title,
    district: l.district,
    listing_type: l.listing_type,
    price: l.price,
    rent: l.rent,
    deposit: l.deposit,
    area_m2: l.area_m2,
    rooms: l.rooms,
    floor: l.floor,
    year_built: l.year_built,
    has_parking: l.has_parking,
    has_elevator: l.has_elevator,
    has_warehouse: l.has_warehouse,
    price_verdict: l.price_verdict,
    price_verdict_pct: l.price_verdict_pct,
    images,
    description: String(l.description || '').replace(/\s+/g, ' ').trim().slice(0, 320),
    price_per_m2: l.price_per_m2,
    total_floors: l.total_floors,
    has_balcony: l.has_balcony,
    has_pool: l.has_pool,
    has_sauna: l.has_sauna,
    has_jacuzzi: l.has_jacuzzi,
    is_furnished: l.is_furnished,
    price_range_min: l.price_range_min,
    price_range_max: l.price_range_max,
    advertiser_type: l.advertiser_type,
    agency_name: l.agency_name,
    source: l.source,
    published_at: l.published_at,
  };
}

// Contact info for a shortlisted unit: a phone if we hold one, otherwise the
// advertiser and the original Divar/Kilid page.
export async function contactFor(token) {
  const res = await fetch(`${API}/api/listings/${encodeURIComponent(token)}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const l = await res.json();
  return {
    phone: l.contact_phone || null,
    advertiserName: l.advertiser_name || l.agency_name || null,
    sourceUrl: l.url || null,
    source: l.source || null,
  };
}

// When nothing fits the budget, find the cheapest unit that fits everything
// else so the agent can say what the budget would need to be.
export async function cheapestIgnoringBudget(filters) {
  if (!filters.max_price) return null;
  const { max_price, ...rest } = filters;
  const qs = new URLSearchParams({ ...rest, sort: 'price_asc', limit: '1' });
  try {
    const res = await fetch(`${API}/api/listings-page?${qs}`, { cache: 'no-store' });
    const items = await res.json();
    const l = items?.[0];
    return l ? l.price || l.rent || null : null;
  } catch {
    return null;
  }
}
