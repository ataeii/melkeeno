'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { fetchMeta } from '@/lib/api';
import { toEnglishDigits } from '@/lib/digits';
import { PAYMENT, LISTING_DAYS, listingIsFree, freeUntilDate } from '@/lib/listingPayment';

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), { ssr: false });

const initialForm = {
  listingType: 'buy',
  district: '',
  address: '',
  lat: null,
  lng: null,
  title: '',
  description: '',
  areaM2: '',
  rooms: '',
  floor: '',
  totalFloors: '',
  yearBuilt: '',
  hasParking: false,
  hasElevator: false,
  hasWarehouse: false,
  hasBalcony: false,
  isFurnished: false,
  hasPool: false,
  hasJacuzzi: false,
  hasSauna: false,
  hasRooftop: false,
  price: '',
  rent: '',
  deposit: '',
  priceType: 'negotiable',
  tradeInterest: 'none',
  tradeNotes: '',
  email: '',
  extraPhones: '',
  notes: '',
};

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500';
const labelClass = 'block text-sm font-semibold text-gray-700 mb-1';

const SellPage = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [districts, setDistricts] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMeta()
      .then((data) => setDistricts(data.districts || []))
      .catch(() => {});
  }, []);

  const set = (key) => (e) => {
    const value = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setNum = (key) => (e) => {
    const value = toEnglishDigits(e.target.value).replace(/[^0-9.]/g, '');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const [receipt, setReceipt] = useState(null); // compressed JPEG data URL
  const free = listingIsFree(); // free-launch period: no payment box, no receipt

  // Screenshots/photos of receipts can be several MB; shrink before upload.
  const pickReceipt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('رسید را به صورت تصویر (عکس یا اسکرین‌شات) بارگذاری کنید');
      e.target.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      setReceipt(c.toDataURL('image/jpeg', 0.8));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => toast.error('خواندن تصویر ممکن نشد');
    img.src = url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.district || !form.title) {
      toast.error('محله و عنوان آگهی الزامی است');
      return;
    }
    if (form.listingType === 'buy' && !form.price) {
      toast.error('قیمت فروش را وارد کنید');
      return;
    }
    if (form.listingType === 'rent' && !form.rent && !form.deposit) {
      toast.error('مبلغ اجاره یا ودیعه را وارد کنید');
      return;
    }

    if (!free && !receipt) {
      toast.error('تصویر رسید پرداخت را بارگذاری کنید');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        receiptData: free ? undefined : receipt,
        areaM2: form.areaM2 ? Number(form.areaM2) : undefined,
        rooms: form.rooms ? Number(form.rooms) : undefined,
        floor: form.floor !== '' ? Number(form.floor) : undefined,
        totalFloors: form.totalFloors ? Number(form.totalFloors) : undefined,
        yearBuilt: form.yearBuilt ? Number(form.yearBuilt) : undefined,
        price: form.price ? Number(form.price) : undefined,
        rent: form.rent ? Number(form.rent) : undefined,
        deposit: form.deposit ? Number(form.deposit) : undefined,
        extraPhones: form.extraPhones
          ? form.extraPhones.split(/[,\s]+/).map((p) => p.trim()).filter(Boolean)
          : [],
      };

      const res = await fetch('/api/user-listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || 'خطایی رخ داد');
        return;
      }

      toast.success('آگهی شما ثبت شد و پس از بررسی منتشر می‌شود');
      router.push('/');
    } catch (error) {
      console.log(error);
      toast.error('خطایی رخ داد');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section dir='rtl' className='max-w-3xl mx-auto px-4 py-8'>
      <h1 className='text-2xl font-extrabold text-navy-800 mb-2'>ثبت آگهی ملک</h1>
      <p className='text-gray-500 text-sm mb-6'>
        اطلاعات ملک خود را وارد کنید. آگهی شما پس از بررسی منتشر خواهد شد.
      </p>

      <form onSubmit={handleSubmit} className='bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col gap-6'>
        {/* Advertiser type is set by the account, not by the poster */}
        <div className='bg-blue-50 text-blue-800 text-sm rounded-lg p-3 leading-6'>
          نوع آگهی‌دهنده بر اساس حساب شما تعیین می‌شود: اگر دفتر املاک شما در بخش «پروفایل ← دفتر املاک» ثبت و
          تایید شده باشد، آگهی با نشان «آژانس املاک» منتشر می‌شود؛ در غیر این صورت با نشان «مالک».
          هر شماره حداکثر ۳ آگهی فعال می‌تواند داشته باشد.
        </div>

        {/* Listing type */}
        <div>
          <label className={labelClass}>نوع آگهی</label>
          <div className='flex gap-2'>
            {[
              { v: 'buy', l: 'فروش' },
              { v: 'rent', l: 'اجاره' },
            ].map(({ v, l }) => (
              <button
                type='button'
                key={v}
                onClick={() => set('listingType')(v)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  form.listingType === v ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className={labelClass}>عنوان آگهی</label>
          <input
            type='text'
            value={form.title}
            onChange={set('title')}
            placeholder='مثلاً: آپارتمان ۸۰ متری دو خواب در پونک'
            className={inputClass}
          />
        </div>

        {/* District + address */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div>
            <label className={labelClass}>محله</label>
            <input
              type='text'
              list='district-options'
              value={form.district}
              onChange={set('district')}
              className={inputClass}
            />
            <datalist id='district-options'>
              {districts.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>
          <div>
            <label className={labelClass}>آدرس دقیق (اختیاری)</label>
            <input type='text' value={form.address} onChange={set('address')} className={inputClass} />
          </div>
        </div>

        {/* Location picker */}
        <div>
          <label className={labelClass}>موقعیت روی نقشه (اختیاری — روی نقشه کلیک کنید)</label>
          <div className='h-64 rounded-lg overflow-hidden border border-gray-200'>
            <LocationPicker lat={form.lat} lng={form.lng} onChange={(lat, lng) => setForm((p) => ({ ...p, lat, lng }))} />
          </div>
        </div>

        {/* Specs */}
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>
          <div>
            <label className={labelClass}>متراژ (متر مربع)</label>
            <input type='text' inputMode='numeric' dir='ltr' value={form.areaM2} onChange={setNum('areaM2')} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>تعداد اتاق</label>
            <input type='text' inputMode='numeric' dir='ltr' value={form.rooms} onChange={setNum('rooms')} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>طبقه</label>
            <input type='text' inputMode='numeric' dir='ltr' value={form.floor} onChange={setNum('floor')} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>تعداد کل طبقات</label>
            <input type='text' inputMode='numeric' dir='ltr' value={form.totalFloors} onChange={setNum('totalFloors')} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>سال ساخت</label>
            <input type='text' inputMode='numeric' dir='ltr' value={form.yearBuilt} onChange={setNum('yearBuilt')} className={inputClass} />
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className={labelClass}>امکانات</label>
          <div className='flex flex-wrap gap-3'>
            {[
              { k: 'hasParking', l: 'پارکینگ' },
              { k: 'hasElevator', l: 'آسانسور' },
              { k: 'hasWarehouse', l: 'انباری' },
              { k: 'hasBalcony', l: 'بالکن' },
              { k: 'isFurnished', l: 'مبله' },
              { k: 'hasPool', l: 'استخر' },
              { k: 'hasJacuzzi', l: 'جکوزی' },
              { k: 'hasSauna', l: 'سونا' },
              { k: 'hasRooftop', l: 'روف تاپ / پشت‌بام' },
            ].map(({ k, l }) => (
              <label key={k} className='flex items-center gap-1.5 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-1.5 cursor-pointer'>
                <input type='checkbox' checked={form[k]} onChange={set(k)} />
                {l}
              </label>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          {form.listingType === 'buy' ? (
            <div>
              <label className={labelClass}>قیمت (تومان)</label>
              <input type='text' inputMode='numeric' dir='ltr' value={form.price} onChange={setNum('price')} className={inputClass} />
            </div>
          ) : (
            <>
              <div>
                <label className={labelClass}>اجاره ماهانه (تومان)</label>
                <input type='text' inputMode='numeric' dir='ltr' value={form.rent} onChange={setNum('rent')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>ودیعه (تومان)</label>
                <input type='text' inputMode='numeric' dir='ltr' value={form.deposit} onChange={setNum('deposit')} className={inputClass} />
              </div>
            </>
          )}
          <div>
            <label className={labelClass}>قیمت ثابت است یا قابل مذاکره؟</label>
            <div className='flex gap-2'>
              {[
                { v: 'fixed', l: 'ثابت' },
                { v: 'negotiable', l: 'قابل مذاکره' },
              ].map(({ v, l }) => (
                <button
                  type='button'
                  key={v}
                  onClick={() => set('priceType')(v)}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    form.priceType === v ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Trade interest */}
        <div>
          <label className={labelClass}>تمایل به معاوضه</label>
          <select value={form.tradeInterest} onChange={set('tradeInterest')} className={inputClass}>
            <option value='none'>تمایلی به معاوضه ندارم</option>
            <option value='house'>معاوضه با خانه</option>
            <option value='car'>معاوضه با ماشین</option>
            <option value='house_or_car'>معاوضه با خانه یا ماشین</option>
          </select>
          {form.tradeInterest !== 'none' && (
            <input
              type='text'
              value={form.tradeNotes}
              onChange={set('tradeNotes')}
              placeholder='توضیحات معاوضه (اختیاری)'
              className={`${inputClass} mt-2`}
            />
          )}
        </div>

        {/* Contact */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div>
            <label className={labelClass}>شماره تماس اصلی</label>
            <input type='text' value={session?.user?.phone || ''} disabled className={`${inputClass} bg-gray-50 text-gray-400`} />
          </div>
          <div>
            <label className={labelClass}>ایمیل (اختیاری)</label>
            <input type='email' value={form.email} onChange={set('email')} className={inputClass} />
          </div>
          <div className='sm:col-span-2'>
            <label className={labelClass}>شماره‌های تماس اضافی (اختیاری، با ویرگول جدا کنید)</label>
            <input type='text' value={form.extraPhones} onChange={set('extraPhones')} className={inputClass} />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className={labelClass}>توضیحات و یادداشت‌های دیگر</label>
          <textarea value={form.notes} onChange={set('notes')} rows={4} className={inputClass} />
        </div>

        {/* Payment (hidden during the free-launch period) */}
        {free ? (
          <div className='rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-gray-700'>
            <p className='font-bold text-gray-800 mb-1'>انتشار آگهی در دوره‌ی راه‌اندازی رایگان است</p>
            <p>
              آگهی پس از تایید، به مدت {LISTING_DAYS.toLocaleString('fa-IR')} روز در سایت نمایش داده می‌شود.
              {freeUntilDate() && ` این پیشنهاد تا ${freeUntilDate().toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })} معتبر است.`}
            </p>
          </div>
        ) : (
        <div className='rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-gray-700'>
          <p className='font-bold text-gray-800 mb-1'>پرداخت هزینه‌ی انتشار</p>
          <p>
            آگهی پس از تایید، به مدت {LISTING_DAYS.toLocaleString('fa-IR')} روز در سایت نمایش داده می‌شود.
            لطفاً هزینه را به کارت زیر واریز و تصویر رسید را بارگذاری کنید.
          </p>
          <p className='mt-2'>
            شماره کارت ({PAYMENT.bank}):{' '}
            <span dir='ltr' className='font-mono font-bold select-all'>{PAYMENT.card.replace(/(\d{4})(?=\d)/g, '$1 ')}</span>
          </p>
          <p>به نام: {PAYMENT.holder}</p>
          <label className={`${labelClass} mt-3`}>تصویر رسید پرداخت (الزامی)</label>
          <input type='file' accept='image/*' onChange={pickReceipt} className='block w-full text-sm' />
          {receipt && <img src={receipt} alt='رسید' className='mt-2 max-h-48 rounded border' />}
        </div>
        )}

        <button
          type='submit'
          disabled={submitting}
          className='w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors'
        >
          {submitting ? 'در حال ثبت...' : 'ثبت آگهی'}
        </button>
      </form>
    </section>
  );
};

export default SellPage;
