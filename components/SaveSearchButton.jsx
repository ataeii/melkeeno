'use client';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import AlertChannels from '@/components/AlertChannels';

// "ذخیره‌ی این جستجو" -- saves the current /properties filters and lets the
// user choose where new-listing alerts go.
export default function SaveSearchButton({ params }) {
  const { status } = useSession();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(null);
  const [saving, setSaving] = useState(false);
  const [channels, setChannels] = useState({ push: false, telegram: false });

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/saved-searches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filters: params }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSaved(data);
      if (data.duplicate) toast.info(data.message);
    } catch (e) {
      toast.error(e.message || 'ذخیره ممکن نشد');
    } finally {
      setSaving(false);
    }
  };

  const openModal = () => {
    setSaved(null);
    setOpen(true);
  };

  return (
    <>
      <button
        type='button'
        onClick={openModal}
        className='border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg px-3 py-2 text-sm font-semibold'
      >
        🔔 ذخیره‌ی جستجو
      </button>

      {open && (
        <div className='fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4' onClick={() => setOpen(false)}>
          <div
            className='bg-cream w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5 space-y-4'
            dir='rtl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between'>
              <h2 className='font-bold text-lg'>آگاه شدن از آگهی‌های جدید</h2>
              <button onClick={() => setOpen(false)} className='text-gray-500 text-xl leading-none' aria-label='بستن'>×</button>
            </div>

            {status !== 'authenticated' ? (
              <div className='space-y-3'>
                <p className='text-sm text-gray-700'>برای ذخیره‌ی جستجو و دریافت اعلان باید وارد حساب خود شوید.</p>
                <Link href='/login' className='inline-block bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-semibold'>ورود / ثبت‌نام</Link>
              </div>
            ) : (
              <>
                {!saved ? (
                  <div className='space-y-3'>
                    <p className='text-sm text-gray-700'>
                      همین جستجو (با فیلترهای فعلی) ذخیره می‌شود و وقتی آگهی تازه‌ای با آن مطابقت داشته باشد خبرتان می‌کنیم.
                    </p>
                    <button onClick={save} disabled={saving} className='bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50'>
                      {saving ? 'در حال ذخیره…' : 'ذخیره‌ی این جستجو'}
                    </button>
                  </div>
                ) : (
                  <p className='text-sm bg-green-50 border border-green-200 rounded-lg p-3 text-green-800'>
                    ✅ ذخیره شد: <b>{saved.label}</b>
                  </p>
                )}

                <p className='text-sm font-semibold text-gray-700'>اعلان را کجا بگیرید؟</p>
                <AlertChannels onChange={setChannels} />
                {saved && !channels.push && !channels.telegram && (
                  <p className='text-xs text-red-600'>هنوز هیچ مسیری برای اعلان فعال نیست؛ حداقل یکی را فعال کنید وگرنه خبری نمی‌گیرید.</p>
                )}
                <Link href='/profile/alerts' className='block text-center text-sm text-blue-700 underline'>مدیریت جستجوهای ذخیره‌شده</Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
