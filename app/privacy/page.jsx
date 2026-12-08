import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import ContactLines from '@/components/ContactLines';

export const metadata = pageMeta({
  title: 'حریم خصوصی | خانه‌داده',
  description: 'چه اطلاعاتی از کاربران خانه‌داده نگهداری می‌شود و چگونه از آن استفاده می‌کنیم.',
  path: '/privacy',
});

const H = ({ children }) => <h2 className='text-base font-bold text-gray-800 mb-2'>{children}</h2>;

const PrivacyPage = () => (
  <section dir='rtl' className='max-w-3xl mx-auto px-4 py-8'>
    <h1 className='text-2xl font-extrabold text-gray-800 mb-6'>حریم خصوصی</h1>
    <div className='bg-white rounded-xl shadow-md p-6 space-y-6 text-sm leading-7 text-gray-700'>
      <div>
        <H>اطلاعاتی که نگهداری می‌کنیم</H>
        <ul className='list-disc pr-5 space-y-1'>
          <li>شماره‌ی موبایل (برای ورود با کد یک‌بارمصرف) و در صورت وارد کردن، نام شما.</li>
          <li>آگهی‌هایی که ثبت می‌کنید، آگهی‌های ذخیره‌شده و جستجوهای ذخیره‌شده‌ی شما.</li>
          <li>پیام‌هایی که از طریق سایت میان کاربران رد و بدل می‌شود و پرسش‌هایی که از خانه‌یار می‌پرسید.</li>
          <li>سابقه‌ی پرداخت‌ها (مبلغ، زمان و شناسه‌ی تراکنش). اطلاعات کارت بانکی در سایت ما نگهداری نمی‌شود.</li>
        </ul>
      </div>
      <div>
        <H>استفاده از اطلاعات</H>
        <p>اطلاعات شما فقط برای ارائه‌ی خدمات سایت (ورود، انتشار آگهی، نمایش اشتراک، ارسال هشدار جستجوهای ذخیره‌شده و پاسخ به پشتیبانی) استفاده می‌شود. اطلاعات شما به شخص ثالث فروخته یا اجاره داده نمی‌شود.</p>
      </div>
      <div>
        <H>اطلاعات عمومی آگهی</H>
        <p>شماره‌ی تماس و مشخصاتی که در آگهی خود می‌نویسید، تا زمانی که آگهی فعال است برای بازدیدکنندگان قابل مشاهده است.</p>
      </div>
      <div>
        <H>حذف اطلاعات</H>
        <p>برای حذف حساب یا آگهی‌های خود از راه‌های زیر درخواست دهید.</p>
        <ContactLines />
      </div>
      <p className='text-xs text-gray-500'>
        <Link href='/terms' className='text-blue-600 underline'>قوانین و شرایط استفاده</Link> · <Link href='/pricing' className='text-blue-600 underline'>تعرفه‌ها</Link>
      </p>
    </div>
  </section>
);

export default PrivacyPage;
