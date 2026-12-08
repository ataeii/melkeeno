'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import AlertChannels from '@/components/AlertChannels';
import Spinner from '@/components/Spinner';

export default function AlertsPage() {
  const { status } = useSession();
  const [searches, setSearches] = useState(null);

  const load = useCallback(() => {
    fetch('/api/saved-searches')
      .then((r) => r.json())
      .then((d) => setSearches(d.searches || []))
      .catch(() => setSearches([]));
  }, []);

  useEffect(() => {
    if (status === 'authenticated') load();
  }, [status, load]);

  const remove = async (id) => {
    await fetch(`/api/saved-searches?id=${id}`, { method: 'DELETE' });
    toast.success('حذف شد');
    load();
  };

  if (status === 'loading') return <Spinner loading />;
  if (status !== 'authenticated') {
    return (
      <div className='max-w-2xl mx-auto p-6 text-center' dir='rtl'>
        <p className='mb-3'>برای دیدن جستجوهای ذخیره‌شده وارد شوید.</p>
        <Link href='/login' className='text-blue-700 underline'>ورود</Link>
      </div>
    );
  }

  return (
    <div className='max-w-2xl mx-auto p-4 sm:p-6 space-y-6' dir='rtl'>
      <h1 className='text-2xl font-bold'>جستجوهای ذخیره‌شده و اعلان‌ها</h1>

      <section>
        <h2 className='font-bold mb-2'>جستجوهای من</h2>
        {searches === null ? (
          <p className='text-gray-500 text-sm'>در حال بارگذاری…</p>
        ) : searches.length === 0 ? (
          <p className='text-gray-500 text-sm'>
            هنوز جستجویی ذخیره نکرده‌اید. در <Link href='/properties' className='text-blue-700 underline'>صفحه‌ی آگهی‌ها</Link> فیلترها را تنظیم و «ذخیره‌ی جستجو» را بزنید.
          </p>
        ) : (
          <ul className='space-y-2'>
            {searches.map((s) => (
              <li key={s._id} className='flex items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl p-3'>
                <span className='text-sm'>{s.districtLabel}</span>
                <button onClick={() => remove(s._id)} className='text-red-600 text-sm shrink-0'>حذف</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className='font-bold mb-2'>مسیر دریافت اعلان</h2>
        <AlertChannels />
      </section>
    </div>
  );
}
