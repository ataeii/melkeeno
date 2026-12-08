import Link from 'next/link';
import AgentPromo from '@/components/AgentPromo';
import connectDB from '@/config/database';
import Article from '@/models/Article';
import ArticleCard from '@/components/ArticleCard';
import PropertyCard from '@/components/PropertyCard';
import { fetchListingsPage } from '@/lib/api';
import { parseQuery, articleSearchFilter, rankArticles } from '@/lib/articleSearch';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'جستجو در خانه‌داده — آگهی‌ها و مقاله‌ها',
  description: 'جستجوی کلیدواژه‌ای در آگهی‌های خرید و اجاره و در مقاله‌های خانه‌داده.',
  robots: { index: false, follow: true },
};

const toFa = (n) => Number(n).toLocaleString('fa-IR');
const PREVIEW = 6;

// Site-wide keyword search: listings (buy + rent, via the listings API's `q`)
// and articles (Mongo). Each block shows a preview and links to the full list.
const SearchPage = async ({ searchParams }) => {
  const terms = parseQuery(searchParams?.q);
  const q = terms.join(' ');

  let buy = { items: [], total: 0 };
  let rent = { items: [], total: 0 };
  let articles = [];
  if (q) {
    const listing = (type) =>
      fetchListingsPage({ listing_type: type, q, sort: 'newest', limit: PREVIEW, offset: 0 }).catch(() => ({ items: [], total: 0 }));
    [buy, rent] = await Promise.all([listing('buy'), listing('rent')]);
    await connectDB();
    const found = await Article.find(articleSearchFilter(terms))
      .select('title slug excerpt category coverEmoji createdAt pinned section')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    articles = rankArticles(JSON.parse(JSON.stringify(found)), terms);
  }
  const enc = encodeURIComponent(q);

  return (
    <section dir='rtl' className='max-w-5xl mx-auto px-4 py-8'>
      <h1 className='text-2xl font-extrabold text-gray-800 mb-4'>جستجو در خانه‌داده</h1>
      <AgentPromo className='mb-5' query={q} title='نمی‌خواهی خودت بگردی؟ به خانه‌یار بگو' />
      <form action='/search' method='get' role='search' className='flex gap-2 mb-6'>
        <input
          type='search'
          name='q'
          defaultValue={q}
          maxLength={80}
          autoFocus={!q}
          placeholder='مثلاً «سعادت‌آباد»، «نوساز»، «پارکینگ»، «وام»'
          aria-label='جستجو'
          className='flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
        <button type='submit' className='bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 rounded-lg'>
          جستجو
        </button>
      </form>

      {!q && <p className='text-gray-500 text-sm'>یک یا چند کلمه بنویسید؛ در عنوان و توضیح آگهی‌ها و متن مقاله‌ها جستجو می‌شود.</p>}

      {q && (
        <>
          {[
            { key: 'buy', label: 'آگهی‌های خرید', data: buy, href: `/properties?q=${enc}&type=buy` },
            { key: 'rent', label: 'آگهی‌های اجاره', data: rent, href: `/properties?q=${enc}&type=rent` },
          ].map(({ key, label, data, href }) => (
            <div key={key} className='mb-10'>
              <div className='flex items-center justify-between mb-3'>
                <h2 className='text-lg font-bold text-gray-800'>
                  {label} <span className='text-sm font-normal text-gray-400'>({toFa(data.total)})</span>
                </h2>
                {data.total > data.items.length && (
                  <Link href={href} className='text-sm font-semibold text-blue-700 hover:underline'>
                    همه‌ی {toFa(data.total)} آگهی روی نقشه ←
                  </Link>
                )}
              </div>
              {data.items.length ? (
                <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                  {data.items.map((item) => (
                    <PropertyCard key={item.token} property={item} />
                  ))}
                </div>
              ) : (
                <p className='text-sm text-gray-500'>آگهی‌ای پیدا نشد.</p>
              )}
            </div>
          ))}

          <div className='mb-10'>
            <h2 className='text-lg font-bold text-gray-800 mb-3'>
              مقاله‌ها <span className='text-sm font-normal text-gray-400'>({toFa(articles.length)})</span>
            </h2>
            {articles.length ? (
              <div className='grid sm:grid-cols-2 gap-4'>
                {articles.slice(0, 8).map((a) => (
                  <ArticleCard key={a.slug} a={a} />
                ))}
              </div>
            ) : (
              <p className='text-sm text-gray-500'>مقاله‌ای پیدا نشد.</p>
            )}
            {articles.length > 8 && (
              <Link href={`/articles?q=${enc}`} className='inline-block mt-3 text-sm font-semibold text-blue-700 hover:underline'>
                همه‌ی {toFa(articles.length)} مقاله ←
              </Link>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default SearchPage;
