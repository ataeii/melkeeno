import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { PRICES, toFa } from '@/lib/pricing';
import ContactLines from '@/components/ContactLines';

export const metadata = pageMeta({
  title: 'تعرفه‌ها و خدمات پولی | خانه‌داده',
  description: 'هزینه‌ی ثبت آگهی ملک و اشتراک خانه‌یار، دستیار هوشمند جستجوی خانه، در خانه‌داده.',
  path: '/pricing',
});

const Card = ({ title, price, period, children, href, cta }) => (
  <div className='bg-white rounded-xl shadow-md p-6 flex flex-col'>
    <h2 className='text-lg font-extrabold text-gray-800 mb-1'>{title}</h2>
    <p className='mb-4'>
      <span className='text-2xl font-extrabold text-blue-700'>{toFa(price)}</span>{' '}
      <span className='text-sm text-gray-500'>تومان / {period}</span>
    </p>
    <div className='text-sm leading-7 text-gray-700 flex-1'>{children}</div>
    <Link href={href} className='mt-4 inline-block text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg'>
      {cta}
    </Link>
  </div>
);

const PricingPage = () => (
  <section dir='rtl' className='max-w-4xl mx-auto px-4 py-8'>
    <h1 className='text-2xl font-extrabold text-gray-800 mb-2'>تعرفه‌ها و خدمات پولی</h1>
    <p className='text-gray-500 text-sm mb-6'>
      جستجوی آگهی‌ها، نقشه، تحلیل قیمت، مقالات و ابزارهای سایت برای همه رایگان است. تنها دو خدمت زیر هزینه دارند. قیمت‌ها به تومان و با احتساب همه‌ی هزینه‌هاست.
    </p>

    <div className='grid md:grid-cols-2 gap-4 mb-8'>
      <Card
        title='ثبت و انتشار آگهی ملک'
        price={PRICES.listing.toman}
        period={`${toFa(PRICES.listing.days)} روز`}
        href='/properties/sell'
        cta='ثبت آگهی'
      >
        <ul className='list-disc pr-5 space-y-1'>
          <li>انتشار یک آگهی فروش یا اجاره در صفحه‌ی املاک خانه‌داده و نقشه‌ی سایت</li>
          <li>نمایش آگهی به‌مدت {toFa(PRICES.listing.days)} روز پس از تایید</li>
          <li>نمایش شماره‌ی تماس شما به بازدیدکنندگان و دریافت پیام از داخل سایت</li>
          <li>آگهی پیش از انتشار توسط تیم خانه‌داده بررسی می‌شود</li>
          <li>پس از پایان مهلت، آگهی بایگانی می‌شود و برای انتشار دوباره، هزینه‌ی یک دوره‌ی دیگر پرداخت می‌شود</li>
        </ul>
      </Card>
      <Card
        title='خانه‌یار، دستیار هوشمند جستجوی خانه'
        price={PRICES.assistant.toman}
        period={`${toFa(PRICES.assistant.days)} روز`}
        href='/assistant'
        cta='امتحان خانه‌یار'
      >
        <ul className='list-disc pr-5 space-y-1'>
          <li>{toFa(PRICES.assistant.freeInquiries)} پرسش‌وجوی نخست رایگان است</li>
          <li>پس از آن، اشتراک {toFa(PRICES.assistant.days)} روزه برای پرسش‌وجوی نامحدود</li>
          <li>خواسته‌ی شما را (بودجه، محله، متراژ و …) می‌پرسد و فهرست کوتاهی از بهترین آگهی‌های مطابق آن را پیشنهاد می‌دهد</li>
          <li>خرید دوباره‌ی اشتراک، {toFa(PRICES.assistant.days)} روز به زمان باقی‌مانده اضافه می‌کند</li>
        </ul>
      </Card>
    </div>

    <div className='bg-white rounded-xl shadow-md p-6 space-y-5 text-sm leading-7 text-gray-700'>
      <div>
        <h2 className='text-base font-bold text-gray-800 mb-1'>روش پرداخت</h2>
        <p>پرداخت از طریق درگاه پرداخت اینترنتی انجام می‌شود و پس از پرداخت موفق، خدمت بلافاصله فعال می‌شود. اطلاعات کارت بانکی شما در سایت خانه‌داده ذخیره نمی‌شود.</p>
      </div>
      <div>
        <h2 className='text-base font-bold text-gray-800 mb-1'>بازگشت وجه</h2>
        <p>
          اگر آگهی شما به‌دلیل مغایرت با قوانین سایت تایید نشود، یا خدمت به‌دلیل خطای فنی ما فعال نشود، کل مبلغ پرداختی بازگردانده می‌شود. جزئیات در{' '}
          <Link href='/terms#refund' className='text-blue-600 underline'>قوانین و شرایط استفاده</Link> آمده است.
        </p>
      </div>
      <div>
        <h2 className='text-base font-bold text-gray-800 mb-1'>ارتباط با ما</h2>
        <ContactLines />
      </div>
      <p className='text-xs text-gray-500'>
        <Link href='/terms' className='text-blue-600 underline'>قوانین و شرایط استفاده</Link> · <Link href='/privacy' className='text-blue-600 underline'>حریم خصوصی</Link> · <Link href='/about' className='text-blue-600 underline'>درباره‌ی ما</Link>
      </p>
    </div>
  </section>
);

export default PricingPage;
