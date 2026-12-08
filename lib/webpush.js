import webpush from 'web-push';
import PushSubscription from '@/models/PushSubscription';

let configured = false;
function configure() {
  if (configured) return true;
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return false;
  webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:info@khanedade.ir', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  configured = true;
  return true;
}

// Sends to every subscription of a user; dead ones (404/410) are removed.
// Returns the number delivered to the push service.
export async function pushToUser(userId, payload) {
  if (!configure()) throw new Error('VAPID keys are not configured');
  const subs = await PushSubscription.find({ userId }).lean();
  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), { TTL: 60 * 60 * 24 });
      sent++;
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) await PushSubscription.deleteOne({ _id: s._id });
      else console.log('[webpush]', err.statusCode || err.message);
    }
  }
  return sent;
}
