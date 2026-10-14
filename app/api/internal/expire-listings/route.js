import connectDB from '@/config/database';
import UserListing from '@/models/UserListing';
import { syncUserListing } from '@/lib/userListingSync';

export const dynamic = 'force-dynamic';

// POST (daily cron, x-internal-secret) -- retires approved listings past expiresAt.
export const POST = async (request) => {
  const secret = process.env.USER_LISTING_SECRET;
  if (!secret || request.headers.get('x-internal-secret') !== secret) {
    return Response.json({ message: 'forbidden' }, { status: 403 });
  }
  await connectDB();
  const due = await UserListing.find({ status: 'approved', expiresAt: { $lte: new Date() } });
  let expired = 0;
  const failed = [];
  for (const l of due) {
    try {
      await syncUserListing(l, 'RETIRED');
      l.status = 'expired';
      await l.save();
      expired++;
    } catch (e) {
      failed.push(String(l._id));
    }
  }
  return Response.json({ due: due.length, expired, failed });
};
