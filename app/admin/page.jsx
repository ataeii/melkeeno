import Link from 'next/link';
import connectDB from '@/config/database';
import UserListing from '@/models/UserListing';
import Office from '@/models/Office';
import AgentPayment from '@/models/AgentPayment';
import User from '@/models/User';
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
  const day = new Date(Date.now() - 86400000);
  const week = new Date(Date.now() - 7 * 86400000);
  const stats = (Model, extra = {}) =>
    Promise.all([
      Model.countDocuments({}),
      Model.countDocuments({ status: 'pending', ...extra }),
      Model.countDocuments({ createdAt: { $gte: day } }),
      Model.countDocuments({ createdAt: { $gte: week } }),
    ]);
  const [L, O, A, U] = await Promise.all([
    stats(UserListing),
    stats(Office),
    stats(AgentPayment),
    Promise.all([
      User.countDocuments({}),
      Promise.resolve(0),
      User.countDocuments({ createdAt: { $gte: day } }),
      User.countDocuments({ createdAt: { $gte: week } }),
    ]),
  ]);

  const items = [
    { href: '/admin/listings', title: 'آگهی‌های ارسالی', s: L },
    { href: '/admin/offices', title: 'آژانس‌های املاک', s: O },
    { href: '/admin/agent-payments', title: 'اشتراک دستیار هوشمند', s: A },
    { href: '/admin/users', title: 'کاربران ثبت‌نام‌شده', s: U, noPending: true },
  ];

  return (
    <section dir='rtl' className='max-w-2xl mx-auto px-4 py-10'>
      <h1 className='text-2xl font-bold mb-6'>مدیریت</h1>
      <div className='grid gap-3'>
        {items.map(({ href, title, s: [total, pending, today, thisWeek], noPending }) => (
          <Link key={href} href={href} className={`block border rounded-lg p-4 hover:bg-gray-50 ${pending > 0 ? 'border-amber-400 bg-amber-50/40' : ''}`}>
            <div className='flex items-center justify-between mb-3'>
              <span className='font-medium'>{title}</span>
              {!noPending && pending > 0 && (
                <span className='text-xs bg-amber-500 text-white rounded-full px-2 py-1'>
                  {fa(pending)} در انتظار بررسی
                </span>
              )}
            </div>
            <div className='grid grid-cols-4 gap-2 text-center text-sm'>
              <Stat label='کل' value={fa(total)} />
              {!noPending && <Stat label='در انتظار' value={fa(pending)} hot={pending > 0} />}
              <Stat label='۲۴ ساعت اخیر' value={fa(today)} hot={today > 0} />
              <Stat label='۷ روز اخیر' value={fa(thisWeek)} hot={thisWeek > 0} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Stat({ label, value, hot }) {
  return (
    <div className='rounded-md bg-white border py-2'>
      <div className={`text-lg font-bold ${hot ? 'text-amber-600' : 'text-gray-800'}`}>{value}</div>
      <div className='text-xs text-gray-500'>{label}</div>
    </div>
  );
}
