import connectDB from '@/config/database';
import UserListing from '@/models/UserListing';
import { getSessionUser } from '@/utils/getSessionUser';
import { advertiserFor } from '@/lib/userListingSync';
import { toEnglishDigits } from '@/lib/digits';
import { listingIsFree } from '@/lib/listingPayment';

const MAX_OWNER_LISTINGS = 3;

export const dynamic = 'force-dynamic';

const NUMERIC_FIELDS = ['areaM2', 'rooms', 'floor', 'totalFloors', 'yearBuilt', 'price', 'rent', 'deposit'];
const REQUIRED_FIELDS = ['listingType', 'district', 'title', 'priceType'];

// GET /api/user-listings — the current user's own submissions (any status)
export const GET = async () => {
  try {
    await connectDB();
    const sessionUser = await getSessionUser();
    if (!sessionUser || !sessionUser.userId) {
      return new Response(JSON.stringify({ message: 'ابتدا وارد شوید' }), { status: 401 });
    }

    const listings = await UserListing.find({ userId: sessionUser.userId }).sort({ createdAt: -1 });
    return new Response(JSON.stringify(listings), { status: 200 });
  } catch (error) {
    console.log(error);
    return new Response(JSON.stringify({ message: 'خطایی رخ داد' }), { status: 500 });
  }
};

export const POST = async (request) => {
  try {
    await connectDB();
    const sessionUser = await getSessionUser();
    if (!sessionUser || !sessionUser.userId) {
      return new Response(JSON.stringify({ message: 'ابتدا وارد شوید' }), { status: 401 });
    }

    const body = await request.json();
    for (const f of ['status', 'publishedAt', 'expiresAt', 'receiptAt']) delete body[f];
    // During the free-launch period (lib/listingPayment.js) no receipt is needed.
    const free = listingIsFree();
    const validReceipt =
      typeof body.receiptData === 'string' &&
      /^data:image\/(jpeg|png|webp);base64,/.test(body.receiptData) &&
      body.receiptData.length <= 3_000_000;
    if (!validReceipt) {
      if (!free) {
        return new Response(JSON.stringify({ message: 'تصویر رسید پرداخت الزامی است' }), { status: 400 });
      }
      delete body.receiptData;
    }
    // Persian digits would fail Number casting; normalise defensively
    for (const f of NUMERIC_FIELDS) {
      if (typeof body[f] === 'string') body[f] = toEnglishDigits(body[f]).trim();
    }

    for (const field of REQUIRED_FIELDS) {
      if (!body[field]) {
        return new Response(JSON.stringify({ message: `فیلد ${field} الزامی است` }), { status: 400 });
      }
    }
    if (body.listingType === 'buy' && !body.price) {
      return new Response(JSON.stringify({ message: 'قیمت فروش الزامی است' }), { status: 400 });
    }
    if (body.listingType === 'rent' && !body.rent && !body.deposit) {
      return new Response(JSON.stringify({ message: 'اجاره یا ودیعه الزامی است' }), { status: 400 });
    }

    // Advertiser type is derived from the account, not self-declared. A phone with
    // more than MAX_OWNER_LISTINGS live listings is acting as an agency and must
    // register an office account.
    const adv = await advertiserFor(sessionUser.userId);
    if (adv.type === 'owner') {
      const active = await UserListing.countDocuments({
        phone: sessionUser.user.phone,
        status: { $in: ['pending', 'approved'] },
      });
      if (active >= MAX_OWNER_LISTINGS) {
        return new Response(
          JSON.stringify({ message: 'برای ثبت بیش از ۳ آگهی باید حساب آژانس املاک ثبت و تایید شده باشد' }),
          { status: 403 }
        );
      }
    }

    const listing = await UserListing.create({
      ...body,
      sellerType: adv.type === 'office' ? 'agent' : 'owner',
      receiptAt: validReceipt ? new Date() : undefined,
      userId: sessionUser.userId,
      phone: sessionUser.user.phone,
      status: 'pending',
    });

    return new Response(JSON.stringify({ id: listing._id, status: listing.status }), { status: 201 });
  } catch (error) {
    console.log(error);
    return new Response(JSON.stringify({ message: 'خطایی رخ داد' }), { status: 500 });
  }
};
