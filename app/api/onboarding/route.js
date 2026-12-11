import connectDB from '@/config/database';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';
import { QUESTIONS, isValidAnswer } from '@/lib/onboarding';

export const dynamic = 'force-dynamic';

export const GET = async () => {
  const s = await getSessionUser();
  if (!s?.userId) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  const u = await User.findById(s.userId).select('onboarding').lean();
  return Response.json({ done: !!u?.onboarding?.completedAt });
};

export const POST = async (request) => {
  const s = await getSessionUser();
  if (!s?.userId) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  let body; try { body = await request.json(); } catch { return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 }); }
  const out = {};
  for (const q of QUESTIONS) {
    if (!isValidAnswer(q.key, body[q.key])) return Response.json({ message: 'پاسخ همه‌ی سؤال‌ها لازم است' }, { status: 400 });
    out[`onboarding.${q.key}`] = body[q.key];
  }
  out['onboarding.completedAt'] = new Date();
  await connectDB();
  await User.findByIdAndUpdate(s.userId, { $set: out });
  return Response.json({ done: true });
};
