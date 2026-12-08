import connectDB from '@/config/database';
import Payment from '@/models/Payment';
import UserListing from '@/models/UserListing';
import { getSessionUser } from '@/utils/getSessionUser';
import { AGENT_PRICE_TOMAN } from '@/lib/agent';
import { LISTING_PRICE_TOMAN } from '@/lib/listingPayment';
import { requestPayment, zarinpalConfigured } from '@/lib/zarinpal';

export const dynamic = 'force-dynamic';

// POST { kind: 'agent' } | { kind: 'listing', listingId } -> { url } to redirect the user to.
// The amount always comes from the server, never from the client.
export const POST = async (request) => {
  const s = await getSessionUser();
  if (!s) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  if (!zarinpalConfigured()) return Response.json({ message: 'درگاه پرداخت در دسترس نیست' }, { status: 503 });

  let b;
  try {
    b = await request.json();
  } catch {
    return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  }

  await connectDB();
  let amountToman;
  let description;
  let listingId;
  if (b.kind === 'agent') {
    amountToman = AGENT_PRICE_TOMAN;
    description = 'اشتراک ماهانه دستیار هوشمند خانه‌یاب';
  } else if (b.kind === 'listing') {
    if (!LISTING_PRICE_TOMAN) return Response.json({ message: 'درگاه پرداخت در دسترس نیست' }, { status: 503 });
    const listing = await UserListing.findOne({ _id: b.listingId, userId: s.userId }).catch(() => null);
    if (!listing) return Response.json({ message: 'آگهی یافت نشد' }, { status: 404 });
    if (listing.status !== 'unpaid') return Response.json({ message: 'هزینه‌ی این آگهی قبلاً پرداخت شده است' }, { status: 409 });
    amountToman = LISTING_PRICE_TOMAN;
    description = 'هزینه انتشار آگهی';
    listingId = listing._id;
  } else {
    return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  }

  try {
    const { authority, url } = await requestPayment({
      amountToman,
      description,
      callbackUrl: `${process.env.NEXTAUTH_URL}/api/payments/callback`,
      mobile: s.user.phone,
    });
    await Payment.create({ userId: s.userId, kind: b.kind, listingId, amountToman, authority });
    return Response.json({ url });
  } catch (e) {
    console.log('[payments]', e.message);
    return Response.json({ message: 'اتصال به درگاه پرداخت ممکن نشد؛ دوباره تلاش کنید' }, { status: 502 });
  }
};
