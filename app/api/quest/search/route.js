import connectDB from '@/config/database';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';
import { runQuest } from '@/lib/quest';
export const dynamic = 'force-dynamic';

// Login required. Payment gate goes here later: check agentAccess(userId) (lib/agent.js) and answer 402.
// Per-user throttle: the endpoint can trigger a paid LLM call.
const hits = new Map();
export const POST = async (request) => {
  const s = await getSessionUser();
  if (!s?.userId) return Response.json({ login: true, message: 'برای جستجو ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  const u = await User.findById(s.userId).select('onboarding.completedAt').lean();
  if (!u?.onboarding?.completedAt) return Response.json({ onboarding: true, message: 'ابتدا چند سؤال کوتاه درباره‌ی خودتان را پاسخ دهید' }, { status: 403 });
  const now = Date.now(), recent = (hits.get(s.userId) || []).filter((t) => now - t < 3600e3);
  if (recent.length >= 20) return Response.json({ message: 'تعداد جستجوها زیاد بود؛ کمی بعد دوباره امتحان کنید.' }, { status: 429 });
  hits.set(s.userId, [...recent, now]);
  let body; try { body = await request.json(); } catch { return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 }); }
  try { return Response.json(await runQuest(body)); }
  catch (e) { console.error('[quest]', e); return Response.json({ message: 'جستجو انجام نشد' }, { status: 500 }); }
};
