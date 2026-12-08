// Twenty-fifth entry in the strict book-order "زبان الگو" track -- Pattern #25, "Access to Water".
// Seventeenth entry in the 2026-09-05 standing format, 2+ photos per side. Global example region: Slovenia (fresh).
//
// Facts checked 2026-10-19:
// - Pattern text (iwritewordsgood.com/apl/patterns/apl025.htm): people yearn for great bodies of water, but their movement
//   toward the water can destroy it -- roads/freeways/industry wreck the edge, or the preserved edge falls into private hands
//   and access is blocked. Alexander cites Jung (water in dreams as a consistent image of the unconscious). Rule: when natural
//   bodies of water occur near settlements, always preserve a belt of common land immediately beside the water; let dense
//   settlement come to the water only at infrequent intervals; width varies (a simple stone promenade a few feet wide along a
//   river bank, or dunes hundreds of yards wide beside a beach); no roads along the water within a mile of it, approach roads at
//   right angles and very far apart (Parallel Roads 23); keep any parking small (103). Links: Sacred Sites 24, Promenade 31.
// - Los Angeles River (en.wikipedia): ~51 mi from Canoga Park to Long Beach; once free-flowing and flooding; now a concrete
//   channel on a fixed course built after a series of early-20th-century floods; unpaved only in the Sepulveda Basin, an 11-mile
//   stretch east of Griffith Park (Glendale Narrows) and the last few miles in Long Beach; in the southern stretch I-710 and
//   high-voltage power lines run within a few hundred feet of the riverbed and rail yards sit on the banks; water today is largely
//   treated-sewage/industrial-residential discharge ("effluent dominated", LA Times 2013); bike path/parks along Glendale Narrows.
// - 1938 flood (en.wikipedia): two Pacific storms, 27 Feb-3 Mar 1938; 10 in (250 mm) in the lowlands, 32 in (810 mm) in mountains;
//   113-115 killed; 5,601 homes and businesses destroyed; ~108,000 acres flooded in LA County, worst in the San Fernando Valley
//   where many communities had been built in the 1920s boom on low-lying farmland, many in old riverbeds; LA River peak ~99,000 cfs;
//   a bridge at the river mouth collapsed killing ten; US Army Corps of Engineers and others then channelised streams in concrete and
//   built dams/debris basins; later storms (1969, 2005) of larger volume did not repeat the destruction.
//   Photo caption from USACE (8 Nov 1937): excavation to deepen the LA River channel and placing a concrete slab under Fletcher
//   Drive Bridge, 600 men employed -- i.e. channel works were already under way before the 1938 flood.
// - Isfahan (en.wikipedia): Si-o-se-pol built 1599-1602 under Shah Abbas I (Allahverdi Khan), 297.76 m, two rows of 33 arches,
//   built as bridge and dam; Khaju Bridge built c.1650 under Abbas II, 23 arches, 133 m, serves as bridge and weir, "a place for
//   public meetings", central pavilion; architects have criticised recent "improvement" works (original stepped base destroyed,
//   riverbed altered). Zayandeh Rud lost permanent flow from 2006 and dried completely before Isfahan in the early 2010s; the
//   article attributes this mainly to human causes (dams, industry, overuse), not only drought.
// - Tehran rivers: Iran Nature journal article (irannature.areeo.ac.ir/article_132344.html, "Descriptive Landscape of Hidden River
//   Valleys in Tehran"): modernisation in the past ~50 years has damaged the river-valleys, valley/river views ignored in planning,
//   many turned into runoff-canal network or effluent; Darabad's river-valley relatively intact; neighbouring housing lacks a proper
//   connection to the valleys.
// - Caspian shore (Taadol newspaper 9 Mar 2019 / Mehr 2018): law of 29 Tir 1354 defines the Caspian buffer as 60 m from the farthest
//   advance of the water in 1342 (1963); any building within it is illegal (Art. 11: up to 3 years' prison and confiscation);
//   press reports say 70-85% of the northern shoreline (~384 km, Astara to Ashuradeh) has been taken by state bodies and companies;
//   Mehr (Tir 1397): official said 80% of Mazandaran's ~480 km coast is occupied, 4% open to the public. Figures are press/official
//   claims, attributed as such.
// - Ljubljana (en.wikipedia + visitljubljana.com): Plečnik's interwar works include the promenade along the Ljubljanica embankments
//   and its bridges (Triple Bridge widened with two side footbridges; Cobblers' Bridge 1930; Trnovo Bridge); UNESCO World Heritage
//   2021 ("The works of Jože Plečnik in Ljubljana - Human Centred Urban Design") includes the embankment promenade and bridges;
//   core centre closed to motor traffic since September 2007 (permit-holders excepted); European Green Capital 2016; river partly
//   flows through the Gruber Canal (1772-1780); embankments today full of cafes with outdoor seating (Visit Ljubljana).
//
// Images downloaded and visually inspected; licences from Commons metadata:
// Khaju Bridge at night with water (LBM1948, April 2000, CC BY-SA 4.0), Khaju Bridge dry bed + "No Bathing" sign (Adam Jones,
// 23 Jun 2012, CC BY-SA 2.0), Darakeh stream (ak ba, 3 Aug 2010, CC BY-SA 3.0), LA River channel (Downtowngal, CC BY-SA 3.0),
// LA channel deepening 8 Nov 1937 (US Army Corps of Engineers, public domain), Ljubljanica embankment (Jean-Pierre Dalbera,
// 20 Jul 2013, CC BY 2.0), Trnovski pristan (Petar Milosevic, 21 Dec 2014, CC BY-SA 4.0).
// Run with: MONGODB_URI="..." node scripts/seed_access_to_water.js
const mongoose = require('mongoose');

const h = (text) => ({ type: 'heading', text });
const p = (text) => ({ type: 'paragraph', text });
const img = (url, caption) => ({ type: 'image', url, caption });

const W = 'https://upload.wikimedia.org/wikipedia/commons/';

const article = {
  title: 'زبان الگو، الگوی شماره ۲۵: «دسترسی به آب» — لبه‌ی آب مال همه است',
  slug: 'zaban-olgo-book25-dastresi-be-ab',
  excerpt:
    'الگوی بیست‌وپنجم «زبان الگو» می‌گوید کنار هر دریا، دریاچه و رودخانه باید نواری از زمین مشترک برای همه نگه داشت و جاده را از لبه‌ی آب دور نگه داشت. از پل‌های خواجو و سی‌وسه‌پل در اصفهان و حریم ۶۰ متری دریای خزر تا بتن‌ریزی رود لس‌آنجلس و نوارهای کنار رود در لیوبلیانای اسلوونی.',
  category: 'معماری و شهرسازی',
  coverEmoji: '🌊',
  author: 'هادی عطایی', // gets the author box + Person schema (lib/authors.js)
  status: 'published',
  content: [
    p('الگوی بیست‌وپنجم کتاب «زبان الگو» ادامه‌ی مستقیم الگوی قبلی است. کریستوفر الکساندر در «مکان‌های مقدس» از مکان‌های طبیعی ویژه حرف زده بود و اینجا از میان آن‌ها سه چیز را جدا می‌کند: ساحل دریا، دریاچه و کنار رودخانه؛ چون جایگزین ندارند و نگه‌داری و استفاده‌ی درست‌شان الگوی جداگانه‌ای می‌خواهد.'),

    h('الگو چه می‌گوید؟'),
    p('الکساندر می‌گوید آدم‌ها میل عمیقی به آب‌های بزرگ دارند (او حتی به یونگ اشاره می‌کند که آب را در خواب‌ها تصویری ثابت از ناخودآگاه می‌دانست). ولی همین حرکت آدم‌ها به سمت آب می‌تواند آب را نابود کند. یا جاده و بزرگراه و کارخانه لبه‌ی آب را خراب می‌کنند و آن‌قدر آلوده یا خطرناکش می‌کنند که عملاً غیرقابل‌دسترس می‌شود؛ یا لبه‌ی آب حفظ می‌شود ولی به دست خصوصی می‌افتد و راه مردم بسته می‌شود.'),
    p('راه‌حل او ساده است: مردم طبیعتاً کنار آب خانه می‌سازند و این اشکالی ندارد، به شرط آنکه زمینِ بلافاصله کنار آب برای استفاده‌ی همگانی نگه داشته شود. عرض این نوار به نوع آب، تراکم ساخت و شرایط بوم‌شناختی بستگی دارد: کنار رودی در شهر پرتراکم ممکن است فقط یک پیاده‌راه سنگی چند قدمی باشد و کنار ساحل یک دریا شاید تپه‌های شنی صدها یارد. شهر متراکم هم فقط در فاصله‌های کم‌تکرار اجازه دارد تا لب آب بیاید. جاده‌ها هم نباید موازی آب باشند؛ الکساندر می‌گوید تا حدود یک مایل از آب جاده‌ی موازی با آب نسازید و راه‌های دسترسی را عمود بر لبه و با فاصله‌ی زیاد بسازید (همان منطق «جاده‌های موازی»، الگوی ۲۳). اگر پارکینگی لازم شد، کوچک باشد.'),

    h('ایران: پل‌هایی که رود را به جای نشستن تبدیل کردند'),
    p('در ایران نمونه‌های درخشانی هست که به «لبه‌ی آب مشترک» نزدیک‌اند، و بهترین‌شان در اصفهان است. سی‌وسه‌پل بین ۱۵۹۹ تا ۱۶۰۲ میلادی در زمان شاه عباس اول به سرپرستی الله‌وردی‌خان ساخته شد؛ ۲۹۷٫۷۶ متر طول، دو ردیف ۳۳ چشمه، و از اول هم پل بود و هم سد. پل خواجو حدود ۱۶۵۰ در زمان شاه عباس دوم ساخته شد: ۱۳۳ متر طول و ۲۳ چشمه، هم پل و هم آب‌بند، و به‌گفته‌ی منابع تاریخی جایی برای گردهمایی مردم. وسط آن شاه‌نشینی هست که گفته می‌شود شاه از آنجا رود را تماشا می‌کرد.'),
    img(W + '8/8b/Isfah%C3%A1n%2C_Puente_Khaju_%282000%29_08.jpg', 'پل خواجو شبانه، با آب در رود زاینده‌رود (فروردین/اردیبهشت ۱۳۷۹). عکس: LBM1948، ویکی‌مدیا کامنز، CC BY-SA 4.0'),
    p('نکته‌ی جالب برای این الگو، هندسه‌ی عبور از رود است. محور چهارباغ، معروف‌ترین خیابان صفوی اصفهان، از روی سی‌وسه‌پل می‌گذرد و رود را با زاویه‌ی قائم قطع می‌کند؛ یعنی شبیه همان «راه دسترسی عمود بر لبه‌ی آب» که الکساندر می‌گوید. این را باید مشاهده‌ی خودم نوشت نه ادعای الکساندر: در متن الگو از اصفهان حرفی نیست.'),
    p('اما صادقانه باید گفت امروز بخش مهمی از این داستان خشک شده. بر اساس منابع، زاینده‌رود از ۱۳۸۵ جریان دائمی‌اش را از دست داد و در اوایل دهه‌ی ۲۰۱۰ میلادی بخش پایین‌دستش پیش از رسیدن به اصفهان کاملاً خشک شد؛ و طبق همان منبع، علت اصلی بیشتر ساخته‌ی دست انسان بوده تا فقط خشکسالی: سدها، صنایع بزرگ و برداشت بیش از حد. این الگو فرض می‌گیرد که آب هست و می‌پرسد لبه‌اش مال کیست؛ در ایران پرسش اول گاهی این است که خودِ آب هست یا نه.'),
    img(W + 'thumb/6/6f/Khaju_Bridge_with_Dry_Bed_of_Zayandeh_River_and_No_Bathing_Sign_-_Isfahan_-_Iran_%287433350814%29.jpg/1280px-Khaju_Bridge_with_Dry_Bed_of_Zayandeh_River_and_No_Bathing_Sign_-_Isfahan_-_Iran_%287433350814%29.jpg', 'همان پل خواجو در تابستان ۱۳۹۱: بستر خشک و تابلوی «شنا ممنوع». عکس: Adam Jones، ویکی‌مدیا کامنز، CC BY-SA 2.0'),

    h('تهران امروز: رود‌دره‌ها و حریم ۶۰ متری دریا'),
    p('تهران هم رود دارد، فقط کمتر دیده می‌شود. رودهای اصلی شهر، مثل دربند، دارکه، فرحزاد، دارآباد، کن و ولنجک، از دره‌های البرز پایین می‌آیند. مقاله‌ای در نشریه‌ی «طبیعت ایران» درباره‌ی «رود‌دره‌های پنهان تهران» می‌گوید نوسازی شهر در حدود پنجاه سال گذشته به این رودها و دره‌هایشان آسیب زده، منظر رود و دره در برنامه‌ریزی شهری نادیده گرفته شده، و بسیاری از آن‌ها به شبکه‌ی کانال رواناب یا مسیر پساب تبدیل شده‌اند. به‌گفته‌ی همان مقاله، محله‌های اطراف هم اتصال درستی به دره‌ها ندارند. دره‌ی رود دارآباد از این میان طبیعی‌تر مانده است.'),
    img(W + 'thumb/f/f9/Darakeh%2C_Tehran%2C_Iran_-_panoramio.jpg/1280px-Darakeh%2C_Tehran%2C_Iran_-_panoramio.jpg', 'رود دارکه در شمال تهران؛ بستر سنگی و طبیعی. عکس: ak ba، ویکی‌مدیا کامنز، CC BY-SA 3.0'),
    p('این همان خطری است که الکساندر می‌گوید: لبه‌ی آب یا نابود می‌شود یا از دسترس بیرون می‌رود. اگر می‌خواهید خودتان رود را ببینید، دره‌های [دربند](/articles/mahalle-darband-tehran)، [دارکه](/articles/mahalle-darakeh-tehran) و [دارآباد](/articles/mahalle-darabad-tehran) هنوز از جاهایی هستند که بستر طبیعی رود در تهران دیده می‌شود (عکس بالا).'),
    p('و نمونه‌ی بزرگ‌تر ملی: دریای خزر. طبق قانون ۲۹ تیر ۱۳۵۴، حریم دریای خزر ۶۰ متر از آخرین نقطه‌ی پیشروی آب در سال ۱۳۴۲ تعریف شده و هر بنا و تأسیساتی در آن ممنوع است؛ طبق همان گزارش، مجازات متخلف تا سه سال حبس و ضبط ملک است. یعنی ایران همین «نوار مشترک کنار آب» را روی کاغذ دارد. ولی گزارش‌های رسانه‌ای نشان می‌دهند اجرا ضعیف بوده: روزنامه‌ی «تعادل» در فروردین ۱۳۹۸ نوشت ۷۰ تا ۸۵ درصد خط ساحلی شمال (حدود ۳۸۴ کیلومتر، از آستارا تا آشوراده) در تصرف نهادهای دولتی و شرکت‌هاست، و «مهر» در تیر ۱۳۹۷ نوشت ۸۰ درصد سواحل مازندران اشغال شده و فقط ۴ درصد در دسترس عموم است. این‌ها ادعای رسانه‌ها و مسئولان است و خودم اندازه نگرفته‌ام، اما جهت حرف روشن است: وقتی لبه‌ی آب به‌جای مال همه، مال مالک ساحل‌نشین می‌شود، الکساندر می‌گوید «راه مردم بسته می‌شود».'),

    h('حومه‌ی آمریکا و رود لس‌آنجلس: آبی که بتن شد'),
    p('بگذارید خودِ ساختار حومه را بگویم. حومه‌ی آمریکایی جایی رشد می‌کند که زمین صاف و ارزان است و زمین صاف و ارزان معمولاً دشت سیلابی یک رود است. نمونه‌ی مشهورش دره‌ی سن‌فرناندو در لس‌آنجلس است: بسیاری از محله‌هایش در رونق دهه‌ی ۱۹۲۰ روی زمین‌های پست و کشاورزی ساخته شد، و به‌گفته‌ی منابع بسیاری از خانه‌ها روی بستر قدیمی رود بودند که چند سالی سیل ندیده بود.'),
    p('سیل آمد. شب سال نو ۱۹۳۳ به ۱۹۳۴ سیلی آبادی‌های لاکرسنتا، مونتروز، لاکاناداو توجونگا را ویران کرد؛ و در اسفند ۱۹۳۸ دو طوفان پشت‌سرهم از اقیانوس آرام رسیدند، در دشت حدود ۱۰ اینچ (۲۵۰ میلی‌متر) و در کوه‌ها حدود ۳۲ اینچ (۸۱۰ میلی‌متر) باران بارید. در کل منطقه بین ۱۱۳ تا ۱۱۵ نفر کشته شدند و ۵٬۶۰۱ خانه و محل کسب نابود شد؛ حدود ۱۰۸ هزار آکر فقط از شهرستان لس‌آنجلس زیر آب رفت. در دهانه‌ی رود پلی فروریخت و ۱۰ نفر کشته شدند. اوج جریان رود لس‌آنجلس حدود ۹۹ هزار فوت‌مکعب در ثانیه برآورد شده.'),
    img(W + 'thumb/8/8a/Los_Angeles_channel_deepening_1937_-_USACE-p15141coll5-18909.jpeg/1280px-Los_Angeles_channel_deepening_1937_-_USACE-p15141coll5-18909.jpeg', 'کندن بستر رود لس‌آنجلس و ریختن دال بتنی زیر پل فلچر درایو، ۸ نوامبر ۱۹۳۷؛ طبق زیرنویس عکس، ۶۰۰ نفر مشغول کار بودند. عکس: سپاه مهندسان ارتش آمریکا، ویکی‌مدیا کامنز، مالکیت عمومی'),
    p('جواب، بتن بود. سپاه مهندسان ارتش آمریکا و نهادهای دیگر پروژه‌ای عظیم را برای پوشاندن بستر و کناره‌ی رود و شاخه‌هایش با بتن پیش بردند و سدها و حوضچه‌های رسوب‌گیر ساختند. کار روی کانال پیش‌تر هم جریان داشت؛ عکس بالا مربوط به نوامبر ۱۹۳۷، چند ماه قبل از آن سیل بزرگ است، و بعد از ۱۹۳۸ ادامه یافت. و باید انصاف داد: این کار جان آدم‌ها را نجات داده. طوفان‌های ۱۹۶۹ و ۲۰۰۵ حجم آب بیشتری از ۱۹۳۸ داشتند و ویرانی آن سال را تکرار نکردند.'),
    img(W + 'thumb/b/ba/Los_Angeles_River_channelized.jpg/1280px-Los_Angeles_River_channelized.jpg', 'رود لس‌آنجلس امروز: کانالی بتنی با مسیر ثابت، پایین‌تر از ریل و پل و خیابان. عکس: Downtowngal، ویکی‌مدیا کامنز، CC BY-SA 3.0'),
    p('قیمتش را اما الکساندر می‌خواند. رودی که حدود ۸۲ کیلومتر (۵۱ مایل) از کانوگا پارک تا لانگ‌بیچ می‌رود، امروز تقریباً همه‌جا در کانال بتنی روی مسیر ثابت جریان دارد؛ بتن‌نشده‌ها فقط مخزن سیل‌گیر سپولودا، یک بخش ۱۱ مایلی شرق گریفیث پارک (گلندیل نارُوز) و چند مایل آخر در لانگ‌بیچ‌اند. در بخش جنوبی، بزرگراه ۷۱۰ و خطوط فشار قوی در فاصله‌ی چند صد پایی بستر رود می‌گذرند و محوطه‌های راه‌آهن روی کناره‌اند؛ یعنی دقیقاً همان چیزی که الکساندر می‌گوید: جاده و صنعت لبه‌ی آب را می‌گیرند. و آبی که امروز در رود می‌رود، به‌گفته‌ی «لس‌آنجلس تایمز» در ۲۰۱۳، بیشترش پساب خانگی و صنعتی است.'),
    p('پس درس این نیست که سیل‌بند نسازید. درس، ترتیب است: وقتی لبه‌ی رود و دشت سیلابی از اول نوار مشترک نیست و خانه‌ها روی آن ساخته می‌شوند، بعداً فقط دو راه می‌ماند: یا سیل خانه‌ها را ببرد یا رود را بکُشیم تا خانه‌ها بمانند. لس‌آنجلس دومی را انتخاب کرد. بعدها بخش‌هایی از لبه‌ی رود را پس گرفتند؛ مثلاً مسیر دوچرخه در گلندیل نارُوز و پارک‌هایی کنار رود ساخته شده. ولی در حومه‌هایی که من دیده‌ام معمولاً آب این‌طور است: یا زیر خیابان در لوله است، یا در برکه‌ی حصارکشیده‌ی یک مجتمع، یا در کانالی که از کنارش رد می‌شوی و کاری با آن نداری (این برداشت شخصی من است، نه آمار). «دسترسی به آب» اینجا اصلاً مسئله‌ی طراحی نبوده؛ کنار گذاشتن آب از زندگی روزمره قاعده بوده.'),

    h('نمونه‌ی زنده در جهان: لیوبلیانا در اسلوونی'),
    p('نمونه‌ی من برای دنیای امروز، لیوبلیانا، پایتخت اسلوونی است. رودخانه‌ی کوچک لیوبلیانیتسا از دل شهر قدیم می‌گذرد (بخشی از مسیرش، دور تپه‌ی قلعه، از کانال گروبر می‌گذرد که بین ۱۷۷۲ تا ۱۷۸۰ ساخته شده؛ یعنی این رود کاملاً طبیعی هم نیست). معمار اسلوونیایی یوزه پلچنیک در فاصله‌ی دو جنگ جهانی بخش بزرگی از شهر را بازطراحی کرد؛ از آثارش، پیاده‌راه کنار ساحل‌های لیوبلیانیتسا و پل‌های آن است: پل سه‌گانه (که دو پل پیاده‌ی کناری هم به آن اضافه شد) و پل کفاش‌ها (۱۹۳۰)؛ پل ترنوو هم، بر شاخه‌ی گرادشیتسا، از کارهای اوست.'),
    img(W + 'thumb/e/e4/Les_rives_de_la_Ljubljanica_%28Ljubljana%29_%289418908322%29.jpg/1280px-Les_rives_de_la_Ljubljanica_%28Ljubljana%29_%289418908322%29.jpg', 'ساحل لیوبلیانیتسا در مرکز لیوبلیانا: درخت بید، دیوار سنگی کنار آب و چتر کافه‌ها. عکس: Jean-Pierre Dalbéra، ویکی‌مدیا کامنز، CC BY 2.0 (۲۰۱۳)'),
    p('نتیجه همان چیزی است که الکساندر برای شهر پرتراکم توصیه می‌کند: نوار مشترک باریکی کنار آب، «یک پیاده‌راه سنگی ساده». ساحل‌های لیوبلیانیتسا امروز، به‌گفته‌ی سایت گردشگری شهر، پر از کافه‌هایی با میز بیرونی است و محل تجمع شهر. در پیاده‌راه ترنوو پله‌هایی از لبه‌ی خیابان تا آب پایین می‌آیند و کنارشان ردیف درخت بید است. یونسکو در ۲۰۲۱ مجموعه‌ی آثار پلچنیک در لیوبلیانا را، که پیاده‌راه ساحل رود و پل‌های آن هم جزوش است، در فهرست میراث جهانی ثبت کرد. هسته‌ی مرکزی شهر هم از سپتامبر ۲۰۰۷ برای خودرو بسته است (به‌جز ساکنانی که مجوز دارند)، و لیوبلیانا در ۲۰۱۶ پایتخت سبز اروپا شد.'),
    img(W + 'thumb/6/66/Trnovski_pristan.jpg/1280px-Trnovski_pristan.jpg', 'پله‌ها و پیاده‌راه ترنوو (Trnovski pristan) کنار لیوبلیانیتسا، با بیدهایی ردیف‌شده. عکس: Petar Milošević، ویکی‌مدیا کامنز، CC BY-SA 4.0 (۲۰۱۴)'),
    p('و برای انصاف: لیوبلیانیتسا رودی کوچک است نه دریا؛ ساختمان‌های شهر قدیم تا لب آب آمده‌اند و فقط یک نوار باریک کنار آب مال همه است، و الکساندر برای شهر پرتراکم همین را می‌پذیرد. این مثال درباره‌ی «ساحل دریا و دشت شنی صدها متری» نیست و جاده‌ی پهن را از لب آب دور نگه‌داشتن را هم نشان نمی‌دهد؛ فقط نشان می‌دهد وقتی لبه‌ی آب جایی برای نشستن و راه رفتن باشد، شهر به آن برمی‌گردد.'),

    h('پیامد برای زندگی کودکان'),
    p('کودکی که لبه‌ی آب را می‌شناسد، با آب بزرگ می‌شود: سنگ می‌اندازد، پا در آب می‌کند، ماهی و ساقه‌ی نی را از نزدیک می‌بیند. اگر رود در کانال بتنی و پشت حصار باشد، آب برایش فقط یک خطر است که باید ازش دور بماند. و این تفاوت از همین نوار کوچک کنار آب شروع می‌شود.'),
    h('پیامد برای زندگی بزرگ‌سالان و سالمندان'),
    p('برای بزرگ‌سالان و سالمندان، لبه‌ی آب مکانی است برای مکث؛ جایی که لازم نیست خرج کنی تا بنشینی. در عکس‌های لیوبلیانا پله و دیوار و درخت را می‌بینید که همه جایی برای نشستن‌اند. نوار مشترکِ کنار آب برای کسی که پول کافه یا باشگاه ندارد تنها دسترسی به آب است.'),
    h('پیامد برای زندگی اجتماعی'),
    p('قاعده‌ی الگو چیزی است که یک شهرداری یا شورا می‌تواند اجرا کند: نوار مشترک را در نقشه‌ی شهر ثبت کند، جاده‌ی موازی آب را متوقف کند و دسترسی‌ها را عمود بر لبه و کم‌تعداد بسازد. حریم ۶۰ متری خزر نشان می‌دهد قانونِ خوب هم کافی نیست؛ بدون اجرا و بدون شفافیت درباره‌ی اینکه چه کسی لب آب را تصرف کرده، نوار مشترک روی کاغذ می‌ماند.'),

    h('نتیجه'),
    p('الگوی ۲۵ می‌گوید کنار هر آب بزرگ باید نواری برای همه نگه داشت و جاده را از آن دور کرد. اصفهان با پل‌هایی که هم پل بودند هم نشستنگاه، و ایران با حریم ۶۰ متری خزر که روی کاغذ مانده، نشان می‌دهند ایده قدیمی و قانونی‌اش هست. لس‌آنجلس نشان داد وقتی از اول برای آب جا نگذاری، بعداً آب را در بتن می‌گذاری؛ و لیوبلیانا نشان داد یک نوار باریک سنگی و درخت، شهر را به رودش برمی‌گرداند.'),
    p('برای ادامه‌ی همین مسیر، الگوی [مکان‌های مقدس (۲۴)](/articles/zaban-olgo-book24-mahalhaye-moghaddas) و [جاده‌های موازی (۲۳)](/articles/zaban-olgo-book23-jadehaye-movazi) را هم ببینید. و اگر دنبال خانه‌ای نزدیک رودها و دره‌های شمال تهران هستید، [آگهی‌های خانه‌داده](/properties) را برحسب محله ببینید.'),
    p('———'),
    p('هادی عطایی — ۲۷ مهر ۱۴۰۵'),
  ],
};

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  const createdAt = new Date('2026-10-19T06:00:00.000Z'); // later than book24 (2026-10-17T06:00:00Z)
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
