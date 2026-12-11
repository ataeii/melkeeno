import connectDB from '@/config/database';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';

// Shared guard: logged in + finished the "About you" questions. Returns { userId } or a Response.
export async function requireQuestUser() {
  const s = await getSessionUser();
  if (!s?.userId) return Response.json({ login: true, message: 'برای جستجو ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  const u = await User.findById(s.userId).select('onboarding.completedAt').lean();
  if (!u?.onboarding?.completedAt) return Response.json({ onboarding: true, message: 'ابتدا چند سؤال کوتاه درباره‌ی خودتان را پاسخ دهید' }, { status: 403 });
  return { userId: s.userId };
}

// Keep stored snapshots small: a few photos are enough to flip through a saved home again.
// The scraper API returns `images` as a JSON string; the UI needs a list of working-looking URLs.
export const photosOf = (l) => {
  let a = l.images;
  if (typeof a === 'string') { try { a = JSON.parse(a); } catch { a = []; } }
  a = Array.isArray(a) ? a.filter((u) => typeof u === 'string' && /^https?:/.test(u)) : [];
  if (!a.length && l.image_url) a = [l.image_url];
  return a.slice(0, 8);
};
export const slim = (l) => ({ ...l, images: photosOf(l), description: String(l.description || '').slice(0, 260) });

const STOP = new Set(['و', 'در', 'با', 'به', 'از', 'که', 'این', 'یک', 'را', 'برای', 'هم', 'خیلی', 'بود', 'است', 'نبود', 'نیست']);
export function keywords(text) {
  return [...new Set(String(text || '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !STOP.has(w)))].slice(0, 5);
}
