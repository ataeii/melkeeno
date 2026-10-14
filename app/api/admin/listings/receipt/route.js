import connectDB from '@/config/database';
import UserListing from '@/models/UserListing';
import { getSessionUser } from '@/utils/getSessionUser';

export const dynamic = 'force-dynamic';

// GET ?id= -- the payment receipt image, admin only.
export const GET = async (request) => {
  const sessionUser = await getSessionUser();
  const adminPhone = process.env.ADMIN_PHONE;
  if (!adminPhone || sessionUser?.user?.phone !== adminPhone) return new Response('forbidden', { status: 403 });

  const id = new URL(request.url).searchParams.get('id');
  await connectDB();
  const l = await UserListing.findById(id).select('+receiptData').lean().catch(() => null);
  const m = l?.receiptData?.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return new Response('no receipt', { status: 404 });
  return new Response(Buffer.from(m[2], 'base64'), {
    headers: { 'Content-Type': m[1], 'Cache-Control': 'private, no-store' },
  });
};
