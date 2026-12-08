import connectDB from '@/config/database';
import Payment from '@/models/Payment';
import { verifyPayment } from '@/lib/zarinpal';
import { fulfillPayment } from '@/lib/payments';

export const dynamic = 'force-dynamic';

// The bank sends the user back here: ?Authority=...&Status=OK|NOK. Trust nothing
// in the query except the authority -- the payment is confirmed server-side.
export const GET = async (request) => {
  const q = new URL(request.url).searchParams;
  const authority = q.get('Authority') || '';
  const back = (status, extra = {}) => {
    const u = new URL('/payment/result', process.env.NEXTAUTH_URL);
    u.searchParams.set('status', status);
    for (const [k, v] of Object.entries(extra)) if (v) u.searchParams.set(k, v);
    return Response.redirect(u, 303);
  };

  await connectDB();
  const payment = await Payment.findOne({ authority });
  if (!payment) return back('failed');
  const kind = payment.kind;

  if (payment.status === 'paid') {
    await fulfillPayment(payment); // no-op when already done; retries a half-finished one
    return back('ok', { kind, ref: payment.refId });
  }
  if (q.get('Status') !== 'OK') {
    await Payment.updateOne({ _id: payment._id, status: 'pending' }, { $set: { status: 'failed' } });
    return back('failed', { kind });
  }

  let v;
  try {
    v = await verifyPayment({ authority, amountToman: payment.amountToman });
  } catch (e) {
    console.log('[payments] verify error', e.message);
    return back('error', { kind }); // stays pending; the user can retry or contact us
  }
  if (!v.ok) {
    await Payment.updateOne({ _id: payment._id, status: 'pending' }, { $set: { status: 'failed' } });
    return back('failed', { kind });
  }
  const paid = await Payment.findOneAndUpdate(
    { _id: payment._id, status: { $ne: 'paid' } },
    { $set: { status: 'paid', refId: v.refId, cardPan: v.cardPan } },
    { new: true }
  );
  await fulfillPayment(paid || payment);
  return back('ok', { kind, ref: v.refId });
};
