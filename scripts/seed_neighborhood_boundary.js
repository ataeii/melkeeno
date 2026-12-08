// Fifteenth entry in the strict book-order "زبان الگو" track -- Pattern
// #15, "Neighborhood Boundary". Seventh entry to follow the 2026-09-05
// standing format (American-suburb violation + verified real-world
// current example with photo) -- see seed_scattered_work.js,
// seed_magic_of_city.js, seed_local_transport_areas.js,
// seed_community_7000.js, seed_subculture_boundary.js and
// seed_identifiable_neighborhood.js for the first six. Deliberately
// distinct from #14 (which covered mahalleh-level سردر gates + بن‌بست
// dead-ends): this one is about the CITY-level gate system (few gates
// relative to city size) and the caravanserai/hammam/meydan functions
// clustered at them, matching the pattern's "wide buffer zone with
// shared functions" requirement specifically. Image downloaded and
// visually inspected before use (shows planters blocking a car lane,
// a 10 km/h marking and a bike lane -- the actual traffic-cutting
// intervention, not just a generic street); license (CC BY-SA 3.0,
// Toniher, 2016-12-31, the superblock's original rollout) confirmed on
// its Commons file page. The Poblenou superblock itself is a still-
// active, expanded-since program, not a one-off historical relic.
// Updated 2026-09-22 (same createdAt/slug, upsert in place) at the user's
// request: added a second photo to both the violation and the good-example
// sections (was 1 each). Violation now has a street-level stroad shot
// (Farm to Market Road 1709, Southlake TX, Free Art License, Awardgive)
// and an elevated wide shot showing one running for miles through
// suburbs (Las Vegas Charleston Blvd, CC BY-SA 3.0, Stan Shebs). Good
// example now also has a second Poblenou superblock photo, a
// pedestrianized intersection rather than a street (CC BY-SA 3.0,
// Toniher, same photographer as the first). Also added a second real-world
// example (user's request) to the "Iran today" closing section: Isfahan's
// Chaharbagh Abbasi boulevard, built by Shah Abbas I (same figure as the
// caravanserai network mentioned earlier in this article) and today
// stone-paved and fully closed to car traffic in its central section --
// replaces the previous, more dismissive framing of Iran's modern effort
// with a genuinely strong, comparable-to-Barcelona example. Photo (Morteza
// Salehi / Tasnim News Agency, CC BY 4.0, 2019-12-07) visually inspected --
// clean pedestrian boulevard, no cars, no watermark.
// Run with: MONGODB_URI="..." node scripts/seed_neighborhood_boundary.js
const mongoose = require('mongoose');

const h = (text) => ({ type: 'heading', text });
const p = (text) => ({ type: 'paragraph', text });
const l = (items) => ({ type: 'list', items });
const img = (url, caption) => ({ type: 'image', url, caption });

const article = {
  title: 'زبان الگو، الگوی شماره ۱۵: «مرز محله» — چرا باید نصف خیابان‌ها را بست',
  slug: 'zaban-olgo-book15-marze-mahalleh',
  excerpt:
    'الگوی پانزدهم کتاب «زبان الگو» یک دستور مشخص و عملی می‌دهد: برای این‌که مرز یک محله واقعاً حس شود، باید دست‌کم نیمی از خیابان‌هایی که از آن عبور می‌کنند را بست یا محدود کرد، و فقط یکی‌دو دروازه برای عبور باقی گذاشت. دروازه‌های شهرهای قدیم ایران، با کاروان‌سرا و حمام و میدانشان، دقیقاً همین ساختار را داشتند؛ «سوپرایای» بارسلونا، نمونه‌ای زنده و همین امروز در حال گسترش از همان ایده است.',
  category: 'معماری و شهرسازی',
  coverEmoji: '🚧',
  status: 'published',
  content: [
    p('الگوی شماره‌ی ۱۵ کتاب «زبان الگو»، با عنوان «مرز محله» (Neighborhood Boundary)، مستقیم‌تر و عملی‌تر از دو الگوی قبلی است. اگر الگوی ۱۳ گفت مرز باید فضای مشترک باشد نه دیوار، و الگوی ۱۴ گفت محله باید دروازه‌ای برای ورود داشته باشد، این الگو می‌پرسد: خب، دقیقاً چطور این دروازه را می‌سازیم؟ پاسخ الکساندر، برخلاف بیشتر الگوهای دیگرش، تقریباً یک دستورالعمل مهندسی است.'),
    h('چرا باید نیمی از خیابان‌ها را بست؟'),
    p('پیشنهاد الکساندر این است: تعداد خیابان‌هایی که از مرز یک محله عبور می‌کنند را دست‌کم به نصف کاهش بده. راه‌های باقی‌مانده را به‌جای این‌که به‌طور یکنواخت باز بگذاری، در یکی‌دو نقطه‌ی مشخص متمرکز کن — همان‌جاها دروازه‌ی واقعی محله می‌شوند. نکته‌ی مهم‌تر اما این است که خودِ نوار مرزی، باید به‌اندازه‌ی کافی عریض باشد تا بتواند کارکردهای مشترک محله را در خودش جا بدهد: پارک، پارکینگ، یک خیابان کوچک با مغازه، یک زمین بازی. مرز، در این تعریف، یک خط نازک نیست — یک نوار زندگی‌جاری است.'),
    h('دروازه‌های شهر ایرانی: تعداد کم، عملکرد زیاد'),
    p('شهرهای قدیم ایران — بر خلاف محله‌های داخلی‌شان که ده‌ها کوچه و سردر داشتند — در مقیاس کل شهر، تعداد دروازه‌های رسمی‌شان را عمداً محدود نگه می‌داشتند. تهران قدیمِ حصاردار، برای نمونه، تنها چند دروازه‌ی شناخته‌شده داشت — دروازه‌ی قزوین، دروازه‌ی شمیران، دروازه‌ی دولاب و چند دروازه‌ی دیگر — نه یک دروازه به ازای هر خیابان. این دقیقاً همان «کاهش تعداد نقاط عبور» است که الکساندر توصیه می‌کند. نکته‌ی جالب‌تر، آن چیزی بود که اطراف همین دروازه‌های محدود شکل می‌گرفت: کاروان‌سرا برای اقامت و تجارت مسافران، حمام عمومی، و اغلب یک میدانچه — یعنی دقیقاً همان کارکردهای مشترکی که الکساندر می‌گوید باید در نوار مرزی جا بگیرند.'),
    h('چرا حومه‌ی آمریکایی دقیقاً نقض این الگوست؟'),
    p('پاسخ این‌جا یک مفهوم شناخته‌شده در نقد شهرسازی آمریکایی دارد: «استرود» (stroad) — ترکیبی از street (خیابان محلی) و road (جاده‌ی پرسرعت) که هیچ‌کدام از این دو را به‌درستی انجام نمی‌دهد. در حومه‌ی آمریکایی معمول، به‌جای این‌که نوار مرزی محله به پارک یا میدان تبدیل شود، به یک استرود چندبانده تبدیل می‌شود: مرکز خرید، پارکینگ‌های وسیع، تابلوهای تجاری بزرگ، عبور سریع خودرو — و تقریباً هیچ فضایی برای ایستادن یا تجمع. مرز، به‌جای نوار زندگی‌جاری، به نواری تبدیل می‌شود که فقط برای رد شدن ساخته شده، نه برای ماندن.'),
    img(
      'https://upload.wikimedia.org/wikipedia/commons/5/5f/Farm_to_Market_Road_1709_in_Southlake%2C_Texas.JPG',
      'استرودی معمولی در ساوت‌لیک، تگزاس — چند خط عبور خودرو، چراغ‌راهنمایی‌های پیاپی، و هیچ فضایی برای پیاده یا ایستادن — عکس: Awardgive (Free Art License)، ویکی‌مدیا کامانز'
    ),
    img(
      'https://upload.wikimedia.org/wikipedia/commons/2/29/Las_Vegas_Charleston_Blvd_1.jpg',
      'بلوار چارلستون در لاس‌وگاس، از بالا — خطی مستقیم و چندبانده که کیلومترها از دل حومه‌های مسکونی رد می‌شود، دقیقاً برخلاف توصیه‌ی الکساندر برای نگه‌داشتن ترافیک عبوری در مرز محله — عکس: Stan Shebs (CC BY-SA 3.0)، ویکی‌مدیا کامانز'
    ),
    h('نمونه‌ی امروزی که این الگو را رعایت می‌کند: سوپرایای بارسلونا'),
    p('از سال ۲۰۱۶، شهرداری بارسلونا طرحی به نام «سوپرایا» (Superilla) را در محله‌ی پوبلنو اجرا کرد و از آن زمان تاکنون به محله‌های دیگر گسترش داده: هر «سوپرایا» یک بلوک ۳در۳ از خیابان‌های شهری را در بر می‌گیرد که تقریباً همه‌ی خیابان‌های داخلی‌اش به روی ترافیک عبوری بسته می‌شوند — فقط خیابان‌های پیرامونی برای عبور خودرو باز می‌مانند، و سرعت داخل محدوده به ۱۰ کیلومتر در ساعت محدود می‌شود. فضایی که از این بستن خیابان‌ها آزاد می‌شود، دقیقاً همان چیزی می‌شود که الکساندر می‌خواهد: مسیر دوچرخه، نیمکت، گلدان‌های بزرگ به‌جای پارکینگ خودرو.'),
    img(
      'https://upload.wikimedia.org/wikipedia/commons/b/b6/Superilla_Poblenou_-_Carrer_Almog%C3%A0vers.jpg',
      'خیابان کارر آلموگاورس در سوپرایای پوبلنو، بارسلونا — گلدان‌های بزرگ به‌جای خط عبور خودرو، محدودیت سرعت ۱۰ کیلومتر و مسیر دوچرخه به‌جای پارکینگ — عکس: Toniher (CC BY-SA 3.0)، ویکی‌مدیا کامانز'
    ),
    img(
      'https://upload.wikimedia.org/wikipedia/commons/b/b7/Superilla_Poblenou_-_Cru%C3%AFlla_Pallars_amb_Llacuna.jpg',
      'تقاطع پالارس و یاکونا، در همان سوپرایای پوبلنو — کف‌سازی جدید و بلوک‌های سبزرنگ به‌جای خودرو، تبدیل یک چهارراه معمولی به فضای پیاده — عکس: Toniher (CC BY-SA 3.0)، ویکی‌مدیا کامانز'
    ),
    h('پیامد برای زندگی کودکان'),
    p('وقتی نیمی از خیابان‌های اطراف یک محله بسته یا محدود می‌شوند، فضای واقعی برای بازی و دوچرخه‌سواری بدون نظارت مداوم بزرگ‌سالان افزایش پیدا می‌کند. کودکی که در سوپرایای پوبلنو بزرگ می‌شود، می‌تواند در همان خیابانی که پیش‌تر گذرگاه ماشین بود، با دوچرخه رفت‌وآمد کند — چیزی که در یک حومه‌ی استرودمحور، حتی فکرش هم خطرناک است.'),
    h('پیامد برای زندگی بزرگ‌سالان'),
    p('نوار مرزی‌ای که به پارک یا خیابان پیاده تبدیل شده، بزرگ‌سالان را وادار می‌کند از خانه بیرون بیایند و در فضایی مشترک، نه فقط در حال عبور، که در حال ماندن باشند — نشستن روی نیمکت، رفتن به مغازه‌ی محلی، دیدن همسایه‌ای که در حال قدم‌زدن است. استرود آمریکایی، دقیقاً همین فرصت را از بین می‌برد: کسی در کنار یک جاده‌ی چهاربانده نمی‌ایستد.'),
    h('پیامد برای زندگی اجتماعی'),
    p('محله‌ای که مرزش نوار زندگی‌جاری است، هم مرز خودش را حفظ می‌کند و هم به ساکنانش دلیلی می‌دهد که در همان مرز با هم برخورد کنند. محله‌ای که مرزش استرود است، نه‌فقط از همسایه‌اش جدا می‌شود، که خودش هم به فضایی غیرقابل‌سکونت برای ساکنان خودش تبدیل می‌شود — جایی که فقط برای رد شدن از آن استفاده می‌شود، نه برای بودن در آن.'),
    h('جایگاه این الگو در سنت ایرانی، و وضعیت امروز'),
    p('اغلب دروازه‌های تاریخی تهران قدیم، در نوسازی‌های اوایل قرن بیستم تخریب شدند و جایشان را میدان‌های ترافیکی گرفتند — که خودشان، به‌جای کاروان‌سرا و حمام، اغلب به گره‌های پرترافیک تبدیل شده‌اند. اما نمونه‌ی زنده و امروزی این الگو را باید در اصفهان جست، نه تهران: خیابان چهارباغ عباسی — همان بلوار ۵.۵ کیلومتری‌ای که شاه‌عباس صفوی (همان پادشاهی که کاروان‌سراهای بخش قبل را هم سامان داد) در قرن هفدهم برای اتصال شمال و جنوب اصفهان بنا کرد — امروز، دست‌کم در بخش میانی‌اش، به‌طور کامل سنگ‌فرش و پیاده‌راه شده و تردد خودرو در آن ممنوع است. از نظر روح ماجرا، این به سوپرایای بارسلونا بسیار نزدیک‌تر است تا به تصویر رایج خیابان‌های شلوغ ایرانی — با این تفاوت که اصفهان، مفهومش را قرن‌ها زودتر امتحان کرده بود. با این‌حال، این هنوز بیشتر استثناست تا قاعده: در بیشتر شهرهای ایران، از جمله خودِ تهران، طرح‌های مشابه محدود به ساعاتی از روز در بافت‌های تاریخی مانده‌اند.'),
    img(
      'https://upload.wikimedia.org/wikipedia/commons/0/06/Autumn_in_Chahar_Bagh_Boulevard_2019-12-07_02.jpg',
      'خیابان چهارباغ عباسی اصفهان — بلوار سنگ‌فرش و کاملاً پیاده، بدون هیچ تردد خودرو — عکس: Morteza Salehi / خبرگزاری تسنیم (CC BY 4.0)، ویکی‌مدیا کامانز'
    ),
    h('نتیجه'),
    p('درسی که از این الگو می‌توان گرفت این است: مرز محله را نمی‌شود فقط با یک تابلو یا خط روی نقشه ساخت — باید واقعاً خیابان بست، و فضای آزادشده را به زندگی مشترک اختصاص داد. دروازه‌های محدود شهر ایرانی قدیم و سوپرایای امروز بارسلونا، با فاصله‌ی قرن‌ها از هم، به یک نتیجه رسیده‌اند؛ استرود آمریکایی، دقیقاً از همین نتیجه فرار کرده است.'),
    p('———'),
    p('هادی عطایی — ۲۸ شهریور ۱۴۰۵'),
  ],
};

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  const createdAt = new Date('2026-09-19T18:00:00.000Z'); // deliberately later than the current top article (2026-09-16T18:00:00Z, book14)
  await col.updateOne(
    { slug: article.slug },
    { $set: { ...article, createdAt, updatedAt: createdAt } },
    { upsert: true }
  );
  console.log('upserted:', article.slug, '-', createdAt.toISOString());
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
