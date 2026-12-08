import Hero from '@/components/Hero';
import AgentHero from '@/components/AgentHero';
import AgentSeoContent from '@/components/AgentSeoContent';
import FeaturedProperties from '@/components/FeaturedProperties';
import HomeProperties from '@/components/HomeProperties';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'خانه‌داده | خانه‌یار، دستیار هوش مصنوعی جستجوی خانه — خرید و اجاره ملک در تهران',
  description:
    'خانه‌یار، ایجنت جستجوی خانه با هوش مصنوعی: بنویسید چه خانه‌ای می‌خواهید تا ۱۰ ملک مناسب را نشانتان دهد. آگهی‌های خرید و اجاره‌ی آپارتمان در تهران با تحلیل قیمت منصفانه و راهنمای محله‌ها — خانه‌داده.',
  keywords: 'دستیار هوش مصنوعی, جستجوی خانه, ایجنت جستجوی خانه, خانه‌یاب با هوش مصنوعی, دستیار خانه‌یاب هوش مصنوعی, املاکی با هوش مصنوعی, خرید و اجاره آپارتمان تهران',
  path: '/',
});

// Was fully dynamic: every visit waited on two uncached fetches of the whole
// listings set (~2.8s TTFB). The shuffled picks only need to change every
// few minutes, so regenerate the page at most every 5 minutes instead.
export const revalidate = 300;

const HomePage = () => {
  return (
    <>
      <AgentHero />
      <Hero />
      <AgentSeoContent />
      <FeaturedProperties />
      <HomeProperties />
    </>
  );
};

export default HomePage;
