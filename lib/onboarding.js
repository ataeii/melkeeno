// Shared by the onboarding screen and API. Keys are stored, labels are shown.
export const QUESTIONS = [
  { key: 'ageRange', title: 'چند سالته؟', opts: [['18-24', '۱۸ تا ۲۴'], ['25-34', '۲۵ تا ۳۴'], ['35-44', '۳۵ تا ۴۴'], ['45-54', '۴۵ تا ۵۴'], ['55+', '۵۵ به بالا']] },
  { key: 'city', title: 'الان در کدام شهر زندگی می‌کنی؟', opts: [['tehran', 'تهران'], ['karaj', 'کرج'], ['isfahan', 'اصفهان'], ['mashhad', 'مشهد'], ['shiraz', 'شیراز'], ['tabriz', 'تبریز'], ['other_iran', 'شهر دیگری در ایران'], ['abroad', 'خارج از ایران']] },
  { key: 'housing', title: 'الان در چه وضعیتی زندگی می‌کنی؟', opts: [['tenant', 'مستأجرم'], ['owner', 'صاحب‌خانه‌ام'], ['family', 'با خانواده'], ['other', 'سایر']] },
  { key: 'household', title: 'چند نفر قرار است در خانه زندگی کنید؟', opts: [['1', 'یک نفر'], ['2', 'دو نفر'], ['3', 'سه نفر'], ['4', 'چهار نفر'], ['5+', 'پنج نفر یا بیشتر']] },
  { key: 'purpose', title: 'ملک را برای چه کاری می‌خواهی؟', opts: [['live', 'سکونت شخصی'], ['invest', 'سرمایه‌گذاری'], ['work', 'محل کار یا دفتر'], ['other', 'سایر']] },
  { key: 'timeline', title: 'چه زمانی می‌خواهی نقل‌مکان کنی؟', opts: [['now', 'همین حالا (تا یک ماه)'], ['1-3m', 'یک تا سه ماه دیگر'], ['3-6m', 'سه تا شش ماه دیگر'], ['browsing', 'فقط در حال بررسی‌ام']] },
];
export const isValidAnswer = (key, val) => !!QUESTIONS.find((q) => q.key === key)?.opts.some(([k]) => k === val);
