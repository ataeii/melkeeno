import connectDB from '@/config/database';
import PushSubscription from '@/models/PushSubscription';
import { getSessionUser } from '@/utils/getSessionUser';

export const dynamic = 'force-dynamic';

// GET: the public VAPID key the browser needs to subscribe (read at request
// time, so it doesn't have to be baked into the build).
export const GET = async () => {
  const key = process.env.VAPID_PUBLIC_KEY;
  if (!key) return Response.json({ message: 'اعلان فعال نیست' }, { status: 503 });
  return Response.json({ publicKey: key });
};

export const POST = async (request) => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  let sub;
  try {
    sub = (await request.json()).subscription;
  } catch {
    return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  }
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth || !/^https:\/\//.test(sub.endpoint)) {
    return Response.json({ message: 'اشتراک نامعتبر' }, { status: 400 });
  }
  await connectDB();
  await PushSubscription.updateOne(
    { endpoint: sub.endpoint },
    { $set: { userId: session.userId, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, userAgent: (request.headers.get('user-agent') || '').slice(0, 200) } },
    { upsert: true }
  );
  return Response.json({ ok: true });
};

export const DELETE = async (request) => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  let endpoint;
  try {
    endpoint = (await request.json()).endpoint;
  } catch {}
  await connectDB();
  if (endpoint) await PushSubscription.deleteOne({ endpoint, userId: session.userId });
  else await PushSubscription.deleteMany({ userId: session.userId });
  return Response.json({ ok: true });
};
