import Link from 'next/link';

export const AGENT_FAQ = [
  {
    q: 'خانه‌یار چیست؟',
    a: 'خانه‌یار دستیار (ایجنت) هوش مصنوعی خانه‌داده برای جستجوی خانه است. شما با جمله‌های خودتان می‌نویسید چه خانه‌ای می‌خواهید؛ مثلاً «آپارتمان حدود ۱۰۰ متری در جنت‌آباد با آسانسور برای اجاره»، و خانه‌یار ده ملک مناسب را از میان آگهی‌های تهران یکی‌یکی نشان می‌دهد.',
  },
  {
    q: 'خانه‌یاب با هوش مصنوعی چطور کار می‌کند؟',
    a: 'هوش مصنوعی متن شما را به محله، بودجه، متراژ، تعداد خواب و امکانات تبدیل می‌کند و در آگهی‌ها جستجو می‌کند. تنها یک سؤال می‌پرسد: خرید، اجاره یا اجاره‌ی کوتاه‌مدت. ملک‌ها بر پایه‌ی مناسب‌بودن قیمت نسبت به بازار همان محله مرتب می‌شوند و هر کدام را می‌توانید رد کنید، برای بعد ذخیره کنید یا اطلاعات تماسش را ببینید.',
  },
  {
    q: 'تفاوت جستجوی خانه با دستیار هوش مصنوعی و فیلتر معمولی چیست؟',
    a: 'در جستجوی معمولی باید محله، قیمت و امکانات را یکی‌یکی انتخاب کنید. در خانه‌یار فقط مثل یک مشاور املاک حرف می‌زنید و دستیار فیلترها را خودش می‌سازد. نتیجه‌ها هم با نقشه یا کارت‌های تصویری و تحلیل قیمت نشان داده می‌شوند تا تصمیم‌گیری سریع‌تر باشد.',
  },
  {
    q: 'آیا استفاده از خانه‌یار رایگان است؟',
    a: 'دستیار متنی خانه‌یار سه جستجوی اول رایگان است و بعد از آن اشتراک ماهانه‌ی ۱۰۰٬۰۰۰ تومان (۱٬۰۰۰٬۰۰۰ ریال) لازم است. جستجوی ایجنتی تصویری در صفحه‌ی اصلی فعلاً با ورود به حساب رایگان است.',
  },
  {
    q: 'آیا خانه‌یار جای مشاور املاک را می‌گیرد؟',
    a: 'خانه‌یار فقط پیشنهاد می‌دهد و به شما در پیدا کردن گزینه‌ها کمک می‌کند. قیمت نهایی، بازدید و معامله را باید مستقیم با آگهی‌دهنده یا مشاور املاک انجام دهید. مشخصات و قیمت‌ها از خود آگهی‌ها می‌آیند و ممکن است تغییر کرده باشند.',
  },
  {
    q: 'خانه‌یار برای کدام شهرها کار می‌کند؟',
    a: 'فعلاً برای تهران؛ از جمله محله‌هایی مثل پونک، سعادت‌آباد، ونک، پاسداران و جنت‌آباد.',
  },
];

const STEPS = [
  ['۱', 'بنویسید چه می‌خواهید', 'مثل یک گفتگوی ساده؛ بدون پر کردن فرم و فیلتر.'],
  ['۲', 'خانه‌یار ۱۰ ملک انتخاب می‌کند', 'با توجه به محله، بودجه و امکانات، و بر پایه‌ی قیمت مناسب نسبت به بازار.'],
  ['۳', 'تصمیم بگیرید', 'رد کنید، برای بعد ذخیره کنید یا اطلاعات تماس را ببینید؛ با نقشه یا کارت.'],
];

// Server-rendered, crawlable explanation of the AI agent. `full` adds the FAQ
// (and its FAQPage structured data); the home page uses the short version.
export default function AgentSeoContent({ full = false }) {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'خانه‌یار',
      alternateName: 'خانه‌یار، دستیار هوش مصنوعی جستجوی خانه',
      description:
        'دستیار هوش مصنوعی خانه‌داده برای جستجوی خانه: توضیح دهید چه خانه‌ای می‌خواهید تا ۱۰ ملک مناسب در تهران به شما نشان داده شود.',
      url: 'https://khanedade.ir/assistant',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web',
      inLanguage: 'fa',
      image: 'https://khanedade.ir/images/khaneyar-logo.jpg',
      offers: [
        { '@type': 'Offer', name: 'سه جستجوی رایگان', price: '0', priceCurrency: 'IRR' },
        { '@type': 'Offer', name: 'اشتراک ماهانه', price: '1000000', priceCurrency: 'IRR' },
      ],
      publisher: { '@type': 'Organization', name: 'خانه‌داده', url: 'https://khanedade.ir' },
    },
  ];
  if (full) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: AGENT_FAQ.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return (
    <section dir='rtl' className='max-w-5xl mx-auto px-4 py-10'>
      {jsonLd.map((d, i) => (
        <script key={i} type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}

      <h2 className='text-xl sm:text-2xl font-extrabold text-gray-800 mb-2'>جستجوی خانه با دستیار هوش مصنوعی خانه‌یار</h2>
      <p className='text-gray-600 leading-8 mb-6'>
        خانه‌یار یک ایجنت جستجوی خانه با هوش مصنوعی است؛ مثل یک مشاور املاک که به زبان خودتان با او حرف می‌زنید. نیازتان را بنویسید تا
        خانه‌یاب هوشمند خانه‌داده در آگهی‌های خرید و اجاره‌ی تهران بگردد و بهترین گزینه‌ها را نشانتان دهد.
      </p>

      <div className='grid sm:grid-cols-3 gap-4 mb-6'>
        {STEPS.map(([n, t, d]) => (
          <div key={n} className='bg-white rounded-xl border border-gray-100 p-4'>
            <div className='text-blue-700 font-extrabold text-lg mb-1'>{n}</div>
            <h3 className='font-bold text-gray-800 mb-1'>{t}</h3>
            <p className='text-sm text-gray-600 leading-7'>{d}</p>
          </div>
        ))}
      </div>

      {!full && (
        <Link href='/assistant' className='inline-block bg-blue-600 text-white rounded-lg px-5 py-2 text-sm font-semibold'>
          با خانه‌یار خانه‌ات را پیدا کن ←
        </Link>
      )}

      {full && (
        <div className='mt-8'>
          <h2 className='text-xl font-extrabold text-gray-800 mb-4'>سؤال‌های متداول درباره‌ی خانه‌یار</h2>
          <div className='space-y-3'>
            {AGENT_FAQ.map((f) => (
              <details key={f.q} className='bg-white rounded-xl border border-gray-100 p-4' open>
                <summary className='font-bold text-gray-800 cursor-pointer'>{f.q}</summary>
                <p className='text-sm text-gray-600 leading-8 mt-2'>{f.a}</p>
              </details>
            ))}
          </div>
          <p className='text-sm text-gray-500 mt-6 leading-7'>
            هنوز ترجیح می‌دهید خودتان بگردید؟ از <Link href='/properties' className='text-blue-700 underline'>جستجوی آگهی‌ها</Link> با فیلتر و نقشه استفاده کنید،
            یا <Link href='/articles' className='text-blue-700 underline'>راهنمای خرید و محله‌ها</Link> را بخوانید.
          </p>
        </div>
      )}
    </section>
  );
}
