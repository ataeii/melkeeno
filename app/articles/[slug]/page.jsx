import Link from 'next/link';
import { notFound } from 'next/navigation';
import connectDB from '@/config/database';
import Article from '@/models/Article';
import ArticleComments from '@/components/ArticleComments';
import { FaArrowRight } from 'react-icons/fa';
import { pageMeta, indexableRobots } from '@/lib/seo';
import AuthorBox from '@/components/AuthorBox';
import AgentPromo from '@/components/AgentPromo';
import { NEIGHBORHOODS } from '@/lib/neighborhoods';
import { authorPerson } from '@/lib/authors';
import { sectionByKey, sectionOf } from '@/lib/articleSections';

const DOMAIN = 'https://khanedade.ir';

// First photo in the article body -- used as its share/Discover image and
// in the Article structured data (69 of 77 articles have one as of 2026-09).
const leadImage = (article) => (article.content || []).find((b) => b.type === 'image' && b.url)?.url || null;

// See app/articles/page.jsx -- without this, a status/content edit in the
// DB wouldn't show up until the next code deploy.
export const dynamic = 'force-dynamic';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });

const getArticle = async (slug) => {
  await connectDB();
  const article = await Article.findOne({ slug });
  if (!article) return null;
  return JSON.parse(JSON.stringify(article));
};

// The "زبان الگو" (Pattern Language) series had zero links between entries
// -- each one was an island only reachable via the flat /articles list or
// the sitemap, with no way for a reader (or crawler) to walk the series.
// This derives prev/next from the live DB rather than baking links into
// each article's stored content, so it stays correct automatically as new
// entries are added without editing past documents.
const SERIES_SLUG_RE = /^zaban-olgo-book(\d+)-/;

const getSeriesNav = async (slug) => {
  const match = slug.match(SERIES_SLUG_RE);
  if (!match) return null;

  await connectDB();
  const entries = await Article.find({ slug: { $regex: '^zaban-olgo-book\\d+-' }, status: 'published' })
    .select('slug title')
    .lean();

  const numbered = entries
    .map((e) => ({ ...e, num: parseInt(e.slug.match(SERIES_SLUG_RE)[1], 10) }))
    .sort((a, b) => a.num - b.num);

  const currentNum = parseInt(match[1], 10);
  const index = numbered.findIndex((e) => e.num === currentNum);
  if (index === -1) return null;

  return {
    prev: index > 0 ? numbered[index - 1] : null,
    next: index < numbered.length - 1 ? numbered[index + 1] : null,
  };
};

export async function generateMetadata({ params }) {
  const article = await getArticle(params.slug);
  if (!article) return { title: 'مقاله یافت نشد' };

  const image = leadImage(article);
  return {
    ...pageMeta({
      title: `${article.title} | خانه‌داده`,
      description: article.excerpt,
      path: `/articles/${article.slug}`,
      type: 'article',
      images: image ? [image] : undefined,
    }),
    // Drafts stay reachable by direct link for review, but must never be
    // indexed or show up in the public /articles list before someone signs
    // off on them. (indexableRobots keeps max-image-preview:large, which
    // Discover requires -- a plain { index, follow } here used to drop it.)
    robots: indexableRobots(article.status === 'published'),
  };
}

// Article text may contain [label](/internal/path) links. Site-relative paths
// plus the explicit EXTERNAL_HOSTS allow-list are turned into links -- anything
// else stays plain text, so a stray or malicious URL in an article body can
// never become an outbound link.
const EXTERNAL_HOSTS = ['sihhafit.com'];
const LINK_RE = /\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g;
const isAllowedHref = (href) => {
  if (href.startsWith('/')) return true;
  try {
    const { hostname } = new URL(href);
    return EXTERNAL_HOSTS.some((h) => hostname === h || hostname === `www.${h}`);
  } catch {
    return false;
  }
};
const renderInline = (text) => {
  if (typeof text !== 'string' || !/\]\((\/|https:\/\/)/.test(text)) return text;
  const parts = [];
  let last = 0;
  let m;
  while ((m = LINK_RE.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (!isAllowedHref(m[2])) {
      parts.push(m[0]);
    } else if (m[2].startsWith('/')) {
      parts.push(
        <Link key={m.index} href={m[2]} className='text-blue-700 underline underline-offset-2 hover:text-blue-900'>
          {m[1]}
        </Link>
      );
    } else {
      parts.push(
        <a key={m.index} href={m[2]} target='_blank' rel='noopener' className='text-blue-700 underline underline-offset-2 hover:text-blue-900'>
          {m[1]}
        </a>
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

const Block = ({ block }) => {
  if (block.type === 'heading') {
    return <h2 className='text-lg font-bold text-gray-800 mt-6 mb-2'>{block.text}</h2>;
  }
  if (block.type === 'list') {
    return (
      <ul className='list-disc pr-5 space-y-1.5 text-gray-700 leading-relaxed mb-4'>
        {block.items.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </ul>
    );
  }
  if (block.type === 'image') {
    return (
      <figure className='mb-4'>
        {/* Plain <img>, not next/image -- article images come from whatever
            verified external source (Wikimedia Commons, etc.) each article
            cites, not a fixed set of allow-listed domains known at build time. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={block.url}
          alt={block.caption || ''}
          loading='lazy'
          className='w-full h-auto rounded-xl border border-gray-100'
        />
        {block.caption && (
          <figcaption className='text-xs text-gray-400 mt-1.5 text-center'>{block.caption}</figcaption>
        )}
      </figure>
    );
  }
  return <p className='text-gray-700 leading-loose mb-4'>{renderInline(block.text)}</p>;
};

const ArticlePage = async ({ params }) => {
  const article = await getArticle(params.slug);
  if (!article) notFound();
  const seriesNav = await getSeriesNav(article.slug);
  const section = sectionByKey(sectionOf(article));

  const image = leadImage(article);
  const publisher = {
    '@type': 'Organization',
    name: 'خانه‌داده',
    url: DOMAIN,
    logo: { '@type': 'ImageObject', url: `${DOMAIN}/icon.png`, width: 400, height: 400 },
  };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    articleSection: article.category,
    datePublished: article.createdAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${DOMAIN}/articles/${article.slug}` },
    image: [image ? image : `${DOMAIN}/images/screen.jpg`],
    // Most articles are unsigned site content -- credit the site itself then.
    author: article.author ? authorPerson(article.author, DOMAIN) : { ...publisher },
    publisher,
  };

  return (
    <section dir='rtl' className='max-w-3xl mx-auto px-4 py-8'>
      {article.status === 'draft' && (
        <div className='bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-4 py-2 mb-6'>
          پیش‌نویس — این مقاله هنوز منتشر نشده و در فهرست عمومی مقالات دیده نمی‌شود.
        </div>
      )}

      <Link href={section.href} className='text-blue-600 text-sm font-semibold inline-flex items-center gap-1 mb-4'>
        <FaArrowRight /> {section.label}
      </Link>

      <div className='flex items-center gap-2 mb-3'>
        <span className='text-3xl'>{article.coverEmoji || '📄'}</span>
        <span className='text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full'>
          {article.category}
        </span>
        <span className='text-xs text-gray-400'>{formatDate(article.createdAt)}</span>
      </div>

      <h1 className='text-2xl font-extrabold text-gray-800 mb-2 leading-relaxed'>{article.title}</h1>
      {article.author && <p className='text-sm text-gray-500 mb-6'>نویسنده: {article.author}</p>}

      <div>
        {article.content.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>

      {(() => {
        const n = NEIGHBORHOODS.find((x) => x.guideSlug === article.slug);
        return n ? (
          <AgentPromo
            className='mt-6'
            query={`خانه در ${n.label}`}
            title={`دنبال خانه در ${n.label} هستی؟ به خانه‌یار بگو`}
          />
        ) : null;
      })()}

      {article.author && <AuthorBox name={article.author} />}

      {article.slug.startsWith('zaban-olgo') && (
        <Link
          href='/articles/zaban-olgo'
          className='mt-6 block text-center text-sm font-semibold text-blue-700 hover:underline'
        >
          فهرست همه‌ی الگوهای مجموعه‌ی «زبان الگو»
        </Link>
      )}

      {seriesNav && (seriesNav.prev || seriesNav.next) && (
        <div className='mt-8 pt-6 border-t border-gray-100 grid grid-cols-2 gap-3'>
          {seriesNav.prev ? (
            <Link
              href={`/articles/${seriesNav.prev.slug}`}
              className='bg-gray-50 hover:bg-gray-100 rounded-xl p-3 text-sm transition-colors'
            >
              <span className='text-gray-400 text-xs block mb-1'>← الگوی قبلی</span>
              <span className='text-gray-800 font-semibold line-clamp-2'>{seriesNav.prev.title}</span>
            </Link>
          ) : (
            <div />
          )}
          {seriesNav.next ? (
            <Link
              href={`/articles/${seriesNav.next.slug}`}
              className='bg-blue-50 hover:bg-blue-100 rounded-xl p-3 text-sm text-left transition-colors'
            >
              <span className='text-blue-400 text-xs block mb-1'>الگوی بعدی →</span>
              <span className='text-blue-800 font-semibold line-clamp-2'>{seriesNav.next.title}</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}

      <ArticleComments articleSlug={article.slug} />

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
};

export default ArticlePage;
