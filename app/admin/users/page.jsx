import Link from 'next/link';
import connectDB from '@/config/database';
import User from '@/models/User';
import ActivateAgentButton from '@/components/ActivateAgentButton';
import { getSessionUser } from '@/utils/getSessionUser';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'کاربران', robots: { index: false, follow: false } };

const PAGE_SIZE = 50;
const fa = (n) => Number(n).toLocaleString('fa-IR');
const faDate = (d) => (d ? new Date(d).toLocaleDateString('fa-IR', { dateStyle: 'medium' }) : '—');

export default async function AdminUsers({ searchParams }) {
  const sessionUser = await getSessionUser();
  const adminPhone = process.env.ADMIN_PHONE;
  if (!adminPhone || sessionUser?.user?.phone !== adminPhone) {
    return (
      <section dir='rtl' className='max-w-xl mx-auto px-4 py-16 text-center'>
        <p className='text-gray-700'>شما به این بخش دسترسی ندارید.</p>
      </section>
    );
  }

  const page = Math.max(1, parseInt(searchParams?.page, 10) || 1);
  // Only digits are kept, so the search term can't carry regex syntax.
  const q = (searchParams?.q || '').replace(/\D/g, '');
  const filter = q ? { phone: { $regex: q } } : {};

  await connectDB();
  const [total, all, users] = await Promise.all([
    User.countDocuments(filter),
    User.countDocuments({}),
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select('phone firstName lastName createdAt agentPaidUntil')
      .lean(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p) => `/admin/users?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;

  return (
    <section dir='rtl' className='max-w-3xl mx-auto px-4 py-10'>
      <div className='flex items-center justify-between mb-2'>
        <h1 className='text-2xl font-bold'>کاربران</h1>
        <Link href='/admin' className='text-sm text-blue-600'>بازگشت</Link>
      </div>
      <p className='text-gray-600 mb-4'>
        {fa(all)} کاربر ثبت‌نام کرده‌اند{q && ` — ${fa(total)} نتیجه برای «${q}»`}.
      </p>
      <form className='mb-4 flex gap-2'>
        <input name='q' defaultValue={q} inputMode='numeric' placeholder='جستجوی شماره‌ی موبایل' className='border rounded-lg px-3 py-2 flex-1' />
        <button className='border rounded-lg px-4 py-2 hover:bg-gray-50'>جستجو</button>
      </form>
      <div className='overflow-x-auto border rounded-lg'>
        <table className='w-full text-sm'>
          <thead className='bg-gray-50 text-gray-600'>
            <tr>
              <th className='text-right p-3'>موبایل</th>
              <th className='text-right p-3'>نام</th>
              <th className='text-right p-3'>تاریخ ثبت‌نام</th>
              <th className='text-right p-3'>اشتراک دستیار</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={String(u._id)} className='border-t'>
                <td className='p-3' dir='ltr'>{u.phone}</td>
                <td className='p-3'>{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</td>
                <td className='p-3'>{faDate(u.createdAt)}</td>
                <td className='p-3'>{u.agentPaidUntil && new Date(u.agentPaidUntil) > new Date() ? `تا ${faDate(u.agentPaidUntil)}` : '—'} <ActivateAgentButton id={String(u._id)} /></td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={4} className='p-6 text-center text-gray-500'>کاربری یافت نشد.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className='flex items-center justify-between mt-4 text-sm'>
          {page > 1 ? <Link href={href(page - 1)} className='text-blue-600'>← قبلی</Link> : <span />}
          <span className='text-gray-500'>صفحه‌ی {fa(page)} از {fa(pages)}</span>
          {page < pages ? <Link href={href(page + 1)} className='text-blue-600'>بعدی →</Link> : <span />}
        </div>
      )}
    </section>
  );
}
