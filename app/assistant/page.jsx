import { Suspense } from 'react';
import AssistantClient from './AssistantClient';
import AgentSeoContent from '@/components/AgentSeoContent';
import { pageMeta, indexableRobots } from '@/lib/seo';

const TITLE = 'خانه‌یار | دستیار هوش مصنوعی جستجوی خانه و املاک در تهران';
const DESC =
  'خانه‌یار ایجنت جستجوی خانه با هوش مصنوعی است: بنویسید چه خانه‌ای می‌خواهید تا ۱۰ ملک مناسب برای خرید یا اجاره در تهران را یکی‌یکی، با تحلیل قیمت، نشانتان دهد.';

export function generateMetadata({ searchParams }) {
  const meta = pageMeta({
    title: TITLE,
    description: DESC,
    path: '/assistant',
    keywords: 'دستیار هوش مصنوعی, جستجوی خانه, ایجنت جستجوی خانه, خانه‌یاب با هوش مصنوعی, دستیار خانه‌یاب هوش مصنوعی, املاکی با هوش مصنوعی, خانه‌یار',
    images: ['/images/khaneyar-logo.jpg'],
  });
  // ?q= variants are personal sessions, not pages to index.
  if (searchParams?.q) meta.robots = indexableRobots(false);
  return meta;
}

export default function AssistantPage() {
  const heading = (
    <h1 className='text-center text-2xl sm:text-3xl font-extrabold leading-snug mb-3'>
      خانه‌یار؛ دستیار هوش مصنوعی جستجوی خانه
    </h1>
  );
  return (
    <>
      <Suspense fallback={<section className='bg-gradient-to-b from-blue-700 to-blue-900 text-white py-8 min-h-[40vh]' dir='rtl'><div className='max-w-5xl mx-auto px-3'>{heading}</div></section>}>
        <AssistantClient heading={heading} />
      </Suspense>
      <AgentSeoContent full />
    </>
  );
}
