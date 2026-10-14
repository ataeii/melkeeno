import Link from 'next/link';
import connectDB from '@/config/database';
import UserListing from '@/models/UserListing';
import Office from '@/models/Office';
import { getSessionUser } from '@/utils/getSessionUser';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'مدیریت', robots: { index: false, follow: false } };

const fa = (n) => Number(n).toLocaleString('fa-IR');

export default async function AdminHome() {
  const sessionUser = await getSessionUser();
  const adminPhone = process.env.ADMIN_PHONE;
  const ok = adminPhone && sessionUser?.user?.phone === adminPhone;

  if (!ok) {
    return (
      <section dir='rtl' className='max-w-xl mx-auto px-4 py-16 text-center'>
        <p className='text-gray-700'>شما به این بخش دسترسی ندارید.</p>
        {!sessionUser && (
          <Link href='/login?callbackUrl=/admin' className='text-blue-600 underline mt-3 inline-block'>
            ورود
          </Link>
        )}
      </section>
    );
  }

  await connectDB();
  const [pendingListings, pendingOffices] = await Promise.all([
    UserListing.countDocuments({ status: 'pending' }),
    Office.countDocuments({ status: 'pending' }),
  ]);

  const items = [
    { href: '/admin/listings', title: 'آگهی‌های ارسالی', pending: pendingListings },
    { href: '/admin/offices', title: 'آژانس‌های املاک', pending: pendingOffices },
  ];

  return (
    <section dir='rtl' className='max-w-xl mx-auto px-4 py-10'>
      <h1 className='text-2xl font-bold mb-6'>مدیریت</h1>
      <div className='grid gap-3'>
        {items.map((i) => (
          <Link key={i.href} href={i.href} className='flex items-center justify-between border rounded-lg p-4 hover:bg-gray-50'>
            <span className='font-medium'>{i.title}</span>
            {i.pending > 0 && (
              <span className='text-xs bg-amber-100 text-amber-800 rounded-full px-2 py-1'>
                {fa(i.pending)} در انتظار بررسی
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
