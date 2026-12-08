import connectDB from '@/config/database';
import SavedSearch from '@/models/SavedSearch';
import User from '@/models/User';
import PushSubscription from '@/models/PushSubscription';
import { getSessionUser } from '@/utils/getSessionUser';
import { sanitizeFilters, filterSummary, currentTokens } from '@/lib/savedSearch';

export const dynamic = 'force-dynamic';
const MAX_PER_USER = 20;

// GET: the user's saved searches plus which alert channels are set up.
export const GET = async () => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  const [searches, user, pushCount] = await Promise.all([
    SavedSearch.find({ userId: session.userId, active: true }).sort({ createdAt: -1 }).select('-notifiedTokens').lean(),
    User.findById(session.userId).select('telegramChatId').lean(),
    PushSubscription.countDocuments({ userId: session.userId }),
  ]);
  return Response.json({ searches, channels: { push: pushCount, telegram: !!user?.telegramChatId } });
};

export const POST = async (request) => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  }
  const filters = sanitizeFilters(body.filters);
  await connectDB();

  const mine = await SavedSearch.find({ userId: session.userId, active: true }).select('filters').lean();
  if (mine.length >= MAX_PER_USER) {
    return Response.json({ message: `حداکثر ${MAX_PER_USER} جستجوی ذخیره‌شده مجاز است` }, { status: 400 });
  }
  const key = JSON.stringify(filters);
  if (mine.some((m) => JSON.stringify(m.filters) === key)) {
    return Response.json({ message: 'این جستجو را قبلاً ذخیره کرده‌اید', duplicate: true }, { status: 200 });
  }

  const notifiedTokens = await currentTokens(filters).catch(() => []);
  const doc = await SavedSearch.create({
    userId: session.userId,
    filters,
    listingType: filters.listing_type,
    districtLabel: filterSummary(filters),
    notifiedTokens,
  });
  return Response.json({ id: doc._id, label: doc.districtLabel }, { status: 201 });
};

export const DELETE = async (request) => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return Response.json({ message: 'شناسه لازم است' }, { status: 400 });
  await connectDB();
  await SavedSearch.updateOne({ _id: id, userId: session.userId }, { $set: { active: false } });
  return Response.json({ ok: true });
};
