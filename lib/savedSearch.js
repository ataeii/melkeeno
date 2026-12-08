// Shared by the saved-searches API. Filters are the same query params the
// /properties page sends to /api/listings-page, so a saved search is replayed
// by the dispatch script with exactly what the user was looking at.
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const TYPE_LABEL = { buy: 'خرید', rent: 'اجاره', short_term: 'اجاره کوتاه‌مدت' };
const AMENITY_LABEL = {
  parking: 'پارکینگ', elevator: 'آسانسور', warehouse: 'انباری', balcony: 'بالکن',
  furnished: 'مبله', pool: 'استخر', jacuzzi: 'جکوزی', sauna: 'سونا',
};

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
};

// Whitelist + normalise whatever the browser sent.
export function sanitizeFilters(raw = {}) {
  const f = { listing_type: ['buy', 'rent', 'short_term'].includes(raw.listing_type) ? raw.listing_type : 'buy' };
  const q = String(raw.q || '').trim().slice(0, 80);
  if (q) f.q = q;
  const district = String(raw.district || '').trim().slice(0, 80);
  if (district) f.district = district;
  if (num(raw.rooms)) f.rooms = num(raw.rooms);
  if (num(raw.min_rooms)) f.min_rooms = num(raw.min_rooms);
  if (num(raw.min_area)) f.min_area = num(raw.min_area);
  if (num(raw.min_price)) f.min_price = num(raw.min_price);
  if (num(raw.max_price)) f.max_price = num(raw.max_price);
  if (raw.amenities) {
    const list = String(raw.amenities).split(',').map((a) => a.trim()).filter((a) => AMENITY_LABEL[a]);
    if (list.length) f.amenities = list.join(',');
  }
  if (['owner', 'office'].includes(raw.advertiser)) f.advertiser = raw.advertiser;
  return f;
}

export function filterSummary(f) {
  const parts = [TYPE_LABEL[f.listing_type] || 'خرید'];
  if (f.q) parts.push(`«${f.q}»`);
  if (f.district) parts.push(f.district);
  if (f.min_rooms) parts.push(`${f.min_rooms}+ خواب`);
  else if (f.rooms) parts.push(`${f.rooms} خواب`);
  if (f.min_area) parts.push(`از ${f.min_area} متر`);
  if (f.min_price) parts.push(`از ${f.min_price.toLocaleString('en-US')} تومان`);
  if (f.max_price) parts.push(`تا ${f.max_price.toLocaleString('en-US')} تومان`);
  if (f.amenities) parts.push(f.amenities.split(',').map((a) => AMENITY_LABEL[a]).join('، '));
  if (f.advertiser) parts.push(f.advertiser === 'owner' ? 'مالک' : 'مشاور');
  return parts.join(' · ');
}

// Tokens of everything matching right now -- stored as "already seen" so the
// first alert fires only for listings that appear after saving.
export async function currentTokens(filters) {
  const qs = new URLSearchParams({ ...filters, sort: 'newest', limit: '100', offset: '0' });
  const res = await fetch(`${API}/api/listings-page?${qs}`, { cache: 'no-store' });
  if (!res.ok) return [];
  const items = await res.json();
  return Array.isArray(items) ? items.map((l) => l.token) : [];
}
