// Server-only: applies a verified Payment. Idempotent -- the `fulfilled` flag
// is claimed atomically, so a double callback cannot extend a plan twice.
import Payment from '@/models/Payment';
import User from '@/models/User';
import UserListing from '@/models/UserListing';
import { AGENT_DAYS } from '@/lib/agent';
import { LISTING_DAYS } from '@/lib/listingPayment';
import { syncUserListing } from '@/lib/userListingSync';
import { notifyAdmin } from '@/lib/telegram';

export async function fulfillPayment(payment) {
  const claimed = await Payment.findOneAndUpdate({ _id: payment._id, fulfilled: false }, { $set: { fulfilled: true } });
  if (!claimed) return;

  if (payment.kind === 'agent') {
    const user = await User.findById(payment.userId).select('agentPaidUntil phone');
    const base = user?.agentPaidUntil && user.agentPaidUntil > new Date() ? user.agentPaidUntil : new Date();
    await User.updateOne({ _id: payment.userId }, { $set: { agentPaidUntil: new Date(base.getTime() + AGENT_DAYS * 86400000) } });
    notifyAdmin(`💳 اشتراک دستیار هوشمند پرداخت شد (${user?.phone || ''}) — ${payment.amountToman.toLocaleString('en')} تومان`).catch(() => {});
    return;
  }

  const listing = await UserListing.findById(payment.listingId);
  if (!listing) return;
  try {
    await syncUserListing(listing, 'PUBLISHED');
    listing.status = 'approved';
    listing.publishedAt = new Date();
    listing.expiresAt = new Date(Date.now() + LISTING_DAYS * 86400000);
  } catch (e) {
    // Paid but not published: leave it for the admin queue rather than lose it.
    console.log('[payments] publish after payment failed', e.message);
    listing.status = 'pending';
    notifyAdmin(`⚠️ پرداخت آگهی انجام شد اما انتشار خودکار ناموفق بود (${listing.phone}). /admin/listings`).catch(() => {});
  }
  await listing.save();
}
