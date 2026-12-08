import crypto from 'crypto';
import connectDB from '@/config/database';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';
import { callRelay } from '@/lib/relay';

export const dynamic = 'force-dynamic';

let cachedUsername = process.env.TELEGRAM_BOT_USERNAME || null;
async function botUsername() {
  if (cachedUsername) return cachedUsername;
  const res = await callRelay('telegram', { method: 'getMe', payload: {} });
  const data = await res.json();
  cachedUsername = data?.result?.username || null;
  return cachedUsername;
}

// POST: start linking -- returns a one-time deep link into the bot.
export const POST = async () => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  const token = crypto.randomBytes(16).toString('hex');
  await User.updateOne(
    { _id: session.userId },
    { $set: { telegramLinkToken: token, telegramLinkExpires: new Date(Date.now() + 30 * 60 * 1000) } }
  );
  let username;
  try {
    username = await botUsername();
  } catch {}
  if (!username) return Response.json({ message: 'ربات تلگرام در دسترس نیست' }, { status: 503 });
  return Response.json({ url: `https://t.me/${username}?start=link_${token}` });
};

// GET: has the link completed yet? (the page polls this after opening Telegram)
export const GET = async () => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  const user = await User.findById(session.userId).select('telegramChatId').lean();
  return Response.json({ linked: !!user?.telegramChatId });
};

export const DELETE = async () => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  await User.updateOne({ _id: session.userId }, { $unset: { telegramChatId: 1, telegramLinkToken: 1, telegramLinkExpires: 1 } });
  return Response.json({ ok: true });
};
