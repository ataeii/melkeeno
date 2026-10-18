// Canonical registry of Tehran neighborhoods melkeeno has real content for
// (a published guide article), used by both the listing detail page's
// "learn about this neighborhood" cross-link and the /properties/district
// landing pages. Kept in one place so the two features can't drift apart.
//
// `test` matches raw scraper district strings, which are inconsistent --
// e.g. "سنگلج (شاپور)", "جماران (نیاوران)", "امام زاده قاسم (نیاوران)" --
// so entries are ordered most-specific-first and checked in order. Only
// "کن" needs an exact match since as a substring it would false-match
// unrelated district names.
// `dbName` is the exact district string to query listings by (the API's
// /api/listings?district= does an exact match, not a substring one) --
// checked against real data on 2026-09-08. A few neighborhoods (Tirdoghlu,
// Khavarshahr, Boroujerdi, Homayounshahr, Kan) had zero scraped listings
// under any spelling as of that check; their district pages still render
// (guide content + an honest "no listings yet" state) rather than 404ing,
// since the guide alone still has standalone SEO value.
// Spelling-tolerant matching for the entries added 2026-10-18 (scraper strings mix ZWNJ and spaces,
// and Arabic ي/ك). Older entries above use plain includes() and are left as they were.
const norm = (s) => String(s).replace(/\u200c/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim();

export const NEIGHBORHOODS = [
  { slug: 'tirdoghlu', label: 'تیردوقلو', dbName: 'تیردوقلو', test: (d) => d.includes('تیردوقلو'), guideSlug: 'mahalle-tirdoghlu-tehran' },
  { slug: 'khavarshahr', label: 'خاورشهر', dbName: 'خاورشهر', test: (d) => d.includes('خاورشهر'), guideSlug: 'mahalle-khavarshahr-tehran' },
  { slug: 'boroujerdi', label: 'شهرک بروجردی', dbName: 'شهرک بروجردی', test: (d) => d.includes('بروجردی'), guideSlug: 'mahalle-boroujerdi-tehran' },
  { slug: 'homayounshahr', label: 'همایون‌شهر', dbName: 'همایون‌شهر', test: (d) => d.includes('همایون'), guideSlug: 'mahalle-homayounshahr-tehran' },
  { slug: 'sanglaj', label: 'سنگلج', dbName: 'سنگلج (شاپور)', test: (d) => d.includes('سنگلج'), guideSlug: 'mahalle-sanglaj-tehran' },
  { slug: 'masoudieh', label: 'مسعودیه', dbName: 'مسعودیه', test: (d) => d.includes('مسعودیه'), guideSlug: 'mahalle-masoudieh-tehran' },
  { slug: 'abouzar', label: 'بلوار ابوذر', dbName: 'ابوذر', test: (d) => d.includes('ابوذر'), guideSlug: 'bolvar-abouzar-tehran' },
  { slug: 'dehghan', label: 'دهقان', dbName: 'دهقان', test: (d) => d.includes('دهقان'), guideSlug: 'mahalle-dehghan-tehran' },
  {
    slug: 'tehranpars-sharghi',
    label: 'تهرانپارس شرقی',
    dbName: 'تهرانپارس شرقی',
    test: (d) => d.includes('تهرانپارس شرقی'),
    guideSlug: 'mahalle-tehranpars-sharghi',
  },
  { slug: 'gisha', label: 'گیشا', dbName: 'گیشا', test: (d) => d.includes('گیشا'), guideSlug: 'mahalle-gisha-tehran' },
  { slug: 'jamaran', label: 'جماران', dbName: 'جماران', test: (d) => d.includes('جماران'), guideSlug: 'mahalle-jamaran-tehran' },
  { slug: 'niavaran', label: 'نیاوران', dbName: 'نیاوران', test: (d) => d.includes('نیاوران'), guideSlug: 'mahalle-niavaran-tehran' },
  { slug: 'mahmoudieh', label: 'محمودیه', dbName: 'محمودیه', test: (d) => d.includes('محمودیه'), guideSlug: 'mahalle-mahmoudieh-tehran' },
  { slug: 'kan', label: 'کن', dbName: 'کن', test: (d) => d.trim() === 'کن', guideSlug: 'mahalle-kan-tehran' },
  // Guides published 2026-10-17; dbName checked against the live listings table on 2026-10-18
  // (neighborhoods with fewer than ~5 live listings, or several spelling variants, are left out).
  { slug: 'pasdaran', label: 'پاسداران', dbName: 'پاسداران', test: (d) => norm(d).includes('پاسداران'), guideSlug: 'mahalle-pasdaran-tehran' },
  { slug: 'saadatabad', label: 'سعادت‌آباد', dbName: 'سعادت‌آباد', test: (d) => norm(d).includes('سعادت آباد'), guideSlug: 'mahalle-saadatabad-tehran' },
  { slug: 'shahrak-gharb', label: 'شهرک غرب', dbName: 'شهرک غرب', test: (d) => norm(d).includes('شهرک غرب'), guideSlug: 'mahalle-shahrak-gharb-tehran' },
  { slug: 'zaferaniyeh', label: 'زعفرانیه', dbName: 'زعفرانیه', test: (d) => norm(d).includes('زعفرانیه'), guideSlug: 'mahalle-zaferaniyeh-tehran' },
  { slug: 'elahieh', label: 'الهیه', dbName: 'الهیه', test: (d) => norm(d).includes('الهیه'), guideSlug: 'mahalle-elahieh-tehran' },
  { slug: 'qeytarieh', label: 'قیطریه', dbName: 'قیطریه', test: (d) => norm(d).includes('قیطریه'), guideSlug: 'mahalle-qeytarieh-tehran' },
  { slug: 'vanak', label: 'ونک', dbName: 'ونک', test: (d) => norm(d) === 'ونک', guideSlug: 'mahalle-vanak-tehran' },
  { slug: 'jordan', label: 'جردن', dbName: 'جردن', test: (d) => norm(d).includes('جردن'), guideSlug: 'mahalle-jordan-tehran' },
  { slug: 'narmak', label: 'نارمک', dbName: 'نارمک', test: (d) => norm(d).includes('نارمک'), guideSlug: 'mahalle-narmak-tehran' },
  { slug: 'pounak', label: 'پونک', dbName: 'پونک', test: (d) => norm(d).includes('پونک'), guideSlug: 'mahalle-pounak-tehran' },
  { slug: 'tajrish', label: 'تجریش', dbName: 'تجریش', test: (d) => norm(d).includes('تجریش'), guideSlug: 'mahalle-tajrish-tehran' },
  { slug: 'valenjak', label: 'ولنجک', dbName: 'ولنجک', test: (d) => norm(d).includes('ولنجک'), guideSlug: 'mahalle-valenjak-tehran' },
  { slug: 'farmaniyeh', label: 'فرمانیه', dbName: 'فرمانیه', test: (d) => norm(d).includes('فرمانیه'), guideSlug: 'mahalle-farmaniyeh-tehran' },
  { slug: 'amiriyeh', label: 'امیریه', dbName: 'امیریه', test: (d) => norm(d).includes('امیریه'), guideSlug: 'mahalle-amiriyeh-tehran' },
  { slug: 'ekbatan', label: 'اکباتان', dbName: 'اکباتان', test: (d) => norm(d).includes('اکباتان'), guideSlug: 'mahalle-ekbatan-tehran' },
  { slug: 'niloufar', label: 'نیلوفر', dbName: 'نیلوفر', test: (d) => norm(d).includes('نیلوفر'), guideSlug: 'mahalle-niloufar-tehran' },
  { slug: 'sattarkhan', label: 'ستارخان', dbName: 'ستارخان', test: (d) => norm(d).includes('ستارخان'), guideSlug: 'mahalle-sattarkhan-tehran' },
  { slug: 'marzdaran', label: 'مرزداران', dbName: 'مرزداران', test: (d) => norm(d).includes('مرزداران'), guideSlug: 'mahalle-marzdaran-tehran' },
  { slug: 'baghfeiz', label: 'باغ‌فیض', dbName: 'باغ فیض', test: (d) => norm(d).includes('باغ فیض'), guideSlug: 'mahalle-baghfeiz-tehran' },
  { slug: 'fatemi', label: 'فاطمی', dbName: 'فاطمی', test: (d) => norm(d).includes('فاطمی'), guideSlug: 'mahalle-fatemi-tehran' },
  { slug: 'tohid', label: 'توحید', dbName: 'توحید', test: (d) => norm(d).includes('توحید'), guideSlug: 'mahalle-tohid-tehran' },
  { slug: 'gholhak', label: 'قلهک', dbName: 'قلهک', test: (d) => norm(d).includes('قلهک'), guideSlug: 'mahalle-gholhak-tehran' },
  { slug: 'amaniyeh', label: 'امانیه', dbName: 'امانیه', test: (d) => norm(d).includes('امانیه'), guideSlug: 'mahalle-amaniyeh-tehran' },
  { slug: 'parvaz', label: 'پرواز', dbName: 'شهرک پرواز', test: (d) => norm(d).includes('پرواز'), guideSlug: 'mahalle-parvaz-tehran' },
  { slug: 'araj', label: 'اراج', dbName: 'اراج', test: (d) => norm(d).includes('اراج'), guideSlug: 'mahalle-araj-tehran' },
  { slug: 'mehran', label: 'مهران', dbName: 'کوی مهران', test: (d) => norm(d).includes('کوی مهران'), guideSlug: 'mahalle-mehran-tehran' },
  { slug: 'sazman-barnameh', label: 'سازمان برنامه', dbName: 'سازمان برنامه', test: (d) => norm(d).includes('سازمان برنامه'), guideSlug: 'mahalle-sazman-barnameh-tehran' },
  { slug: 'chizar', label: 'چیذر', dbName: 'چیذر', test: (d) => norm(d).includes('چیذر'), guideSlug: 'mahalle-chizar-tehran' },
  { slug: 'doros', label: 'دروس', dbName: 'دروس', test: (d) => norm(d).includes('دروس'), guideSlug: 'mahalle-doros-tehran' },
  { slug: 'moniriyeh', label: 'منیریه', dbName: 'منیریه', test: (d) => norm(d).includes('منیریه'), guideSlug: 'mahalle-moniriyeh-tehran' },
  { slug: 'seyedkhandan', label: 'سیدخندان', dbName: 'سیدخندان', test: (d) => norm(d).includes('سیدخندان'), guideSlug: 'mahalle-seyedkhandan-tehran' },
  { slug: 'asman', label: 'آسمان', dbName: 'آسمان', test: (d) => norm(d).includes('آسمان'), guideSlug: 'mahalle-asman-tehran' },
  { slug: 'darband', label: 'دربند', dbName: 'دربند', test: (d) => norm(d).includes('دربند'), guideSlug: 'mahalle-darband-tehran' },
  { slug: 'jahad', label: 'جهاد', dbName: 'جهاد', test: (d) => norm(d) === 'جهاد', guideSlug: 'mahalle-jahad-tehran' },
  { slug: 'ajudanieh', label: 'آجودانیه', dbName: 'آجودانیه', test: (d) => norm(d).includes('آجودانیه'), guideSlug: 'mahalle-ajudanieh-tehran' },
  { slug: 'bagh-ferdows', label: 'باغ فردوس', dbName: 'باغ فردوس', test: (d) => norm(d).includes('باغ فردوس'), guideSlug: 'mahalle-bagh-ferdows-tehran' },
  { slug: 'yousefabad', label: 'یوسف‌آباد', dbName: 'یوسف‌آباد', test: (d) => norm(d).includes('یوسف آباد'), guideSlug: 'mahalle-yousefabad-tehran' },
  { slug: 'ekhtiarieh', label: 'اختیاریه', dbName: 'اختیاریه', test: (d) => norm(d).includes('اختیاریه'), guideSlug: 'mahalle-ekhtiarieh-tehran' },
  { slug: 'aghdasieh', label: 'اقدسیه', dbName: 'اقدسیه', test: (d) => norm(d).includes('اقدسیه'), guideSlug: 'mahalle-aghdasieh-tehran' },
  { slug: 'lavizan', label: 'لویزان', dbName: 'لویزان', test: (d) => norm(d).includes('لویزان'), guideSlug: 'mahalle-lavizan-tehran' },
  { slug: 'heravi', label: 'هروی', dbName: 'هروی', test: (d) => norm(d).includes('هروی'), guideSlug: 'mahalle-heravi-tehran' },
  { slug: 'sohrevardi-shomali', label: 'سهروردی', dbName: 'سهروردی', test: (d) => norm(d).includes('سهروردی'), guideSlug: 'mahalle-sohrevardi-shomali-tehran' },
  { slug: 'sohanak', label: 'سوهانک', dbName: 'سوهانک', test: (d) => norm(d).includes('سوهانک'), guideSlug: 'mahalle-sohanak-tehran' },
  { slug: 'azgol', label: 'ازگل', dbName: 'ازگل', test: (d) => norm(d).includes('ازگل'), guideSlug: 'mahalle-azgol-tehran' },
  { slug: 'darabad', label: 'دارآباد', dbName: 'دارآباد', test: (d) => norm(d).includes('دارآباد'), guideSlug: 'mahalle-darabad-tehran' },
  { slug: 'amirabad', label: 'امیرآباد', dbName: 'امیرآباد', test: (d) => norm(d).includes('امیرآباد'), guideSlug: 'mahalle-amirabad-tehran' },
  { slug: 'darakeh', label: 'درکه', dbName: 'درکه', test: (d) => norm(d).includes('درکه'), guideSlug: 'mahalle-darakeh-tehran' },
  { slug: 'shamsabad', label: 'شمس‌آباد', dbName: 'شمس‌آباد', test: (d) => norm(d).includes('شمس آباد'), guideSlug: 'mahalle-shamsabad-tehran' },
  { slug: 'shahrak-rahahan', label: 'شهرک راه‌آهن', dbName: 'شهرک راه‌آهن', test: (d) => norm(d).includes('راه آهن'), guideSlug: 'mahalle-shahrak-rahahan-tehran' },
  { slug: 'daryacheh-chitgar', label: 'دریاچه چیتگر', dbName: 'دریاچه شهدای خلیج فارس', test: (d) => norm(d).includes('دریاچه شهدای خلیج فارس'), guideSlug: 'mahalle-daryacheh-chitgar-tehran' },
  { slug: 'zafar', label: 'ظفر', dbName: 'ظفر', test: (d) => norm(d).includes('ظفر'), guideSlug: 'mahalle-zafar-tehran' },
  { slug: 'sadeghieh', label: 'صادقیه', dbName: 'صادقیه', test: (d) => norm(d).includes('صادقیه'), guideSlug: 'mahalle-sadeghieh-tehran' },
  { slug: 'ostad-moein', label: 'استاد معین', dbName: 'استاد معین', test: (d) => norm(d).includes('استاد معین'), guideSlug: 'mahalle-ostad-moein-tehran' },
  { slug: 'iran', label: 'ایران', dbName: 'ایران', test: (d) => norm(d) === 'ایران', guideSlug: 'mahalle-iran-tehran' },
  { slug: 'javadieh', label: 'جوادیه', dbName: 'جوادیه', test: (d) => norm(d) === 'جوادیه', guideSlug: 'mahalle-javadieh-tehran' },
  { slug: 'naziabad', label: 'نازی‌آباد', dbName: 'نازی‌آباد', test: (d) => norm(d).includes('نازی آباد'), guideSlug: 'mahalle-naziabad-tehran' },
];

export function findNeighborhood(district) {
  if (!district) return null;
  return NEIGHBORHOODS.find(({ test }) => test(district)) || null;
}

export function findNeighborhoodBySlug(slug) {
  return NEIGHBORHOODS.find((n) => n.slug === slug) || null;
}
