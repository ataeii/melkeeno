import Link from 'next/link';
import { HOW, COMPARE, FAQ, homeJsonLd } from '@/lib/homeSeo';

// Server-rendered and crawlable (the guided search above is interactive/client-side).
export default function HomeSeoContent({ full = false }) {
  return (
    <section dir='rtl' className='bg-gray-50 border-t border-gray-100'>
      <div className='max-w-5xl mx-auto px-4 py-12'>
        {homeJsonLd.map((d, i) => <script key={i} type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />)}

        <h2 className='text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3'>روشی تازه برای پیدا کردن خانه</h2>
        <p className='text-gray-600 leading-8 mb-8 max-w-3xl'>
          خانه‌داده جستجوی خانه را از «پر کردن فیلتر» به «گفتگو با یک ایجنت» تبدیل کرده است. با چند سؤال تصویری و نقشه‌ی تهران بگو چه می‌خواهی؛
          ایجنت خانه‌یار در آگهی‌های خرید و اجاره می‌گردد، ۱۰ خانه‌ی نزدیک به خواسته‌ات را می‌آورد و هرچه بیشتر ذخیره یا رد کنی، دقیق‌تر می‌شود.
          این جستجوی ایجنتی خانه است؛ برای خرید آپارتمان، اجاره، رهن و اقامت کوتاه‌مدت در تهران.
        </p>

        <h2 className='text-xl font-extrabold text-gray-900 mb-4'>جستجوی ایجنتی خانه چطور کار می‌کند؟</h2>
        <ol className='grid sm:grid-cols-3 gap-4 mb-10'>
          {HOW.map(([t, d], i) => (
            <li key={t} className='bg-white rounded-2xl border border-gray-200 p-5'>
              <div className='w-8 h-8 rounded-full bg-blue-500 text-white font-extrabold flex items-center justify-center mb-3'>{(i + 1).toLocaleString('fa-IR')}</div>
              <h3 className='font-bold text-gray-900 mb-1'>{t}</h3>
              <p className='text-sm text-gray-600 leading-7'>{d}</p>
            </li>))}
        </ol>

        <h2 className='text-xl font-extrabold text-gray-900 mb-4'>جستجوی ایجنتی خانه‌داده در برابر جستجوی معمولی</h2>
        <div className='overflow-x-auto mb-10'>
          <table className='w-full text-sm bg-white rounded-2xl overflow-hidden border border-gray-200'>
            <thead><tr className='bg-gray-100 text-gray-700'><th className='p-3 text-right'> </th><th className='p-3 text-right'>جستجوی معمولی</th><th className='p-3 text-right text-blue-700'>جستجوی ایجنتی خانه‌داده</th></tr></thead>
            <tbody>{COMPARE.map(([k, a, b]) => (
              <tr key={k} className='border-t border-gray-100'><th scope='row' className='p-3 text-right font-bold text-gray-800'>{k}</th><td className='p-3 text-gray-600'>{a}</td><td className='p-3 text-gray-900 font-semibold'>{b}</td></tr>))}</tbody>
          </table>
        </div>

        <h2 className='text-xl font-extrabold text-gray-900 mb-4'>سؤال‌های متداول</h2>
        <div className='space-y-3 mb-8'>
          {(full ? FAQ : FAQ.slice(0, 5)).map(([q, a]) => (
            <details key={q} className='bg-white rounded-xl border border-gray-200 p-4'>
              <summary className='font-bold text-gray-900 cursor-pointer'>{q}</summary>
              <p className='text-sm text-gray-600 leading-8 mt-2'>{a}</p>
            </details>))}
        </div>

        <p className='text-sm text-gray-500 leading-8'>
          {!full && <><Link href='/smart-home-search' className='text-blue-700 underline'>درباره‌ی جستجوی ایجنتی خانه بیشتر بخوان</Link> · </>}
          می‌خواهی خودت بگردی؟ <Link href='/properties' className='text-blue-700 underline'>آگهی‌های خانه</Link> با فیلتر و نقشه ·
          {' '}<Link href='/places' className='text-blue-700 underline'>امکانات محله</Link> ·
          {' '}<Link href='/materials' className='text-blue-700 underline'>قیمت مصالح</Link> ·
          {' '}<Link href='/articles' className='text-blue-700 underline'>مقاله‌های خرید و اجاره</Link>
        </p>
      </div>
    </section>
  );
}
