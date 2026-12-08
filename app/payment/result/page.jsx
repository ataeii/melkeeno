import Link from 'next/link';

export const metadata = { title: 'نتیجه پرداخت', robots: { index: false, follow: false } };

const OK = {
  agent: { text: 'اشتراک ۳۰ روزه‌ی دستیار هوشمند شما فعال شد.', href: '/assistant', cta: 'ادامه با خانه‌یار' },
  listing: { text: 'پرداخت انجام شد و آگهی شما منتشر شد.', href: '/properties', cta: 'مشاهده‌ی آگهی‌ها' },
};

export default function PaymentResultPage({ searchParams }) {
  const { status, kind, ref } = searchParams || {};
  const ok = status === 'ok' && OK[kind];
  return (
    <section className='max-w-lg mx-auto px-4 py-16 text-center' dir='rtl'>
      {ok ? (
        <>
          <p className='text-5xl mb-4'>✅</p>
          <h1 className='text-xl font-bold mb-2'>پرداخت موفق</h1>
          <p className='text-gray-700 leading-7'>{ok.text}</p>
          {ref && <p className='mt-2 text-sm text-gray-500'>کد پیگیری: <span dir='ltr' className='font-mono'>{ref}</span></p>}
          <Link href={ok.href} className='inline-block mt-6 bg-blue-600 text-white rounded-lg px-5 py-2 font-semibold'>{ok.cta}</Link>
        </>
      ) : (
        <>
          <p className='text-5xl mb-4'>{status === 'error' ? '⚠️' : '❌'}</p>
          <h1 className='text-xl font-bold mb-2'>{status === 'error' ? 'تایید پرداخت ممکن نشد' : 'پرداخت انجام نشد'}</h1>
          <p className='text-gray-700 leading-7'>
            {status === 'error'
              ? 'اگر مبلغ از حساب شما کسر شده، تا چند ساعت دیگر به حساب شما برمی‌گردد یا با ما تماس بگیرید.'
              : 'مبلغی از حساب شما کسر نشده است. می‌توانید دوباره تلاش کنید.'}
          </p>
          <Link href={kind === 'listing' ? '/properties/sell' : '/assistant'} className='inline-block mt-6 bg-blue-600 text-white rounded-lg px-5 py-2 font-semibold'>تلاش دوباره</Link>
        </>
      )}
    </section>
  );
}
