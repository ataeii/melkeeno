import Quest from '@/components/Quest';
import AgentSeoContent from '@/components/AgentSeoContent';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'خانه‌داده | خانه‌یار، دستیار هوش مصنوعی جستجوی خانه — خرید و اجاره ملک در تهران',
  description:
    'خانه‌یار، ایجنت جستجوی خانه با هوش مصنوعی: بنویسید چه خانه‌ای می‌خواهید تا ۱۰ ملک مناسب را نشانتان دهد. آگهی‌های خرید و اجاره‌ی آپارتمان در تهران با تحلیل قیمت منصفانه و راهنمای محله‌ها — خانه‌داده.',
  keywords: 'دستیار هوش مصنوعی, جستجوی خانه, ایجنت جستجوی خانه, خانه‌یاب با هوش مصنوعی, دستیار خانه‌یاب هوش مصنوعی, املاکی با هوش مصنوعی, خرید و اجاره آپارتمان تهران',
  path: '/',
});

const HomePage = () => (
  <>
    <Quest />
    <AgentSeoContent />
  </>
);

export default HomePage;
