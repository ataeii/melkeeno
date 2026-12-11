import Quest from '@/components/Quest';
import HomeSeoContent from '@/components/HomeSeoContent';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'خانه‌داده | روشی تازه برای پیدا کردن خانه: جستجوی ایجنتی با سؤال تصویری و نقشه‌ی تهران',
  description:
    'خانه را به روشی تازه پیدا کن: ایجنت هوشمند خانه‌یار چند سؤال تصویری می‌پرسد، در آگهی‌های دیوار و کلید می‌گردد و ۱۰ خانه‌ی نزدیک به خواسته‌ات را با نقشه می‌آورد؛ حتی اگر دقیقاً مطابق نباشد. با ذخیره و رد کردن تو دقیق‌تر می‌شود.',
  keywords: 'جستجوی ایجنتی خانه, روش جدید پیدا کردن خانه, جستجوی هوشمند ملک, خانه‌یاب هوشمند, دستیار هوش مصنوعی خانه, اجاره خانه در تهران, خرید آپارتمان در تهران, رهن و اجاره, نقشه‌ی تهران, خانه‌یار',
  path: '/',
});

const HomePage = () => (
  <>
    <Quest />
    <HomeSeoContent />
  </>
);

export default HomePage;
