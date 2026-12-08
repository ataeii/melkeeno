import connectDB from '@/config/database';
import { getSessionUser } from '@/utils/getSessionUser';
import { pushToUser } from '@/lib/webpush';

export const dynamic = 'force-dynamic';

export const POST = async () => {
  const session = await getSessionUser();
  if (!session) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  await connectDB();
  try {
    const sent = await pushToUser(session.userId, {
      title: 'خانه‌داده',
      body: 'اعلان‌ها فعال است ✅ از این پس آگهی‌های جدید جستجوهای ذخیره‌شده‌ی شما را همین‌جا می‌بینید.',
      url: '/profile/alerts',
      tag: 'test',
    });
    return Response.json({ sent });
  } catch (err) {
    return Response.json({ message: 'ارسال اعلان ممکن نشد' }, { status: 503 });
  }
};
