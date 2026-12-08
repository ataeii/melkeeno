// Twenty-sixth entry in the strict book-order "زبان الگو" track -- Pattern #26, "Life Cycle".
// Eighteenth entry in the 2026-09-05 standing format, 2+ photos per side. Global example region: Singapore (fresh).
//
// Facts checked 2026-10-24:
// - Pattern text (iwritewordsgood.com/apl/patterns/apl026.htm): a real community must provide, in full, for the balance of human
//   life; opens with Shakespeare's seven ages (As You Like It II.vii); argues (A) the life cycle is a psychological reality --
//   Erikson's eight stages (trust, autonomy, initiative, industry, identity, intimacy, generativity, integrity) -- and (B) growth
//   from one stage to the next is not inevitable, it needs a community with a balanced life cycle; exchanges between ages are
//   mutual (child <-> parents, old <-> young). Alexander says that in place of such communities "we have retirement villages,
//   bedroom suburbs, teenage culture, ghettos of unemployed, college towns, mass cemeteries, industrial parks". Rule: make
//   certain the full cycle of life is represented and balanced in each community, with the settings for every stage and the
//   settings that mark the passage between stages (Holy Ground 66 etc.). He says plainly the pattern is "no more than an
//   indication of work that needs to be done".
// - Iran demographics (en.wikipedia Demographics of Iran): 2016 census 65+ = 6.1% (4,871,518 of 79,926,270), 0-14 = 24.0%;
//   total fertility rate (UN estimates) 2016 2.07, 2021 1.69; registered vital statistics 2024 1.44, 2025 1.35 (citing
//   Intellinews). Figures quoted as reported, not independently checked.
// - Behesht-e Zahra (en.wikipedia): opened 29 June 1970, 534 ha, about 1,600,000 graves, southern part of metropolitan Tehran,
//   served by Tehran Metro Line 1.
// - Kahrizak Charity (sign in the photo): "آسایشگاه خیریه کهریزک ... تاسیس ۱۳۵۱", sub-sign "مرکز نگهداری، درمان و آموزش معلولین و
//   سالمندان"; Kahrizak is in the south of Tehran (a Line 1 metro station bears the name). Nothing else about its operation
//   was checked.
// - Youngtown / Sun City (en.wikipedia + search summaries): Youngtown, Arizona, founded 1954, generally described as the first
//   planned community for retirees; one book abstract says it was the first development with a minimum age (then 65) and a ban
//   on children as permanent residents; Arizona AG Grant Woods found the age ordinance unenforceable and Youngtown repealed it
//   in 1999 (one source says 1998). Sun City: Del E. Webb Development Co. bought the land June 1959, opened 1 January 1960 with
//   five model homes, a shopping centre, a recreation centre and a golf course; ~100,000 people came on the opening weekend
//   (about ten times the expected number) and it earned a Time cover story; 2020 census: 39,931 residents, median age 72.6,
//   75.7% aged 65+; the Sun City Home Owners Association led an effort to stay out of any school district (a way of reducing
//   taxes), so the area is unorganised school territory and K-12 pupils attend schools in neighbouring districts.
//   Commons file: the "Sun City DEVCO Model #1", a white brick bungalow built 1959 at 10801 W. Oakmont Drive, now the
//   Del Webb Sun Cities Museum.
// - Kampung Admiralty (en.wikipedia + architectureau/WAF summaries): HDB project designed by WOHA, Singapore's first integrated
//   retirement community project; 11 storeys, two residential blocks with about 100 studio flats for seniors; ground-floor
//   community plaza and pharmacy, 900-seat hawker centre (level 2), Admiralty Medical Centre (levels 3-4, run by Khoo Teck Puat
//   Hospital), community garden (level 9); active-ageing hub co-located with a childcare centre (reported as the first public
//   project in Singapore to bring childcare and senior centres together); officially opened 12 May 2018; World Building of the
//   Year at the 2018 World Architecture Festival (535 projects, 57 countries). NO freely licensed photo exists on Commons, so
//   the photos are of Our Tampines Hub (below).
// - Our Tampines Hub (en.wikipedia): officially opened 6 August 2017 (phased from Nov 2016), S$500 million, People's Association,
//   architect DP Architects, 7 floors on 5.3 ha, designed with feedback from 15,000 nearby residents; replaced the old Tampines
//   Stadium, Sports Hall, Swimming Complex, HDB branch office and Tampines Library; six pools, a library, a playground, a
//   24/7 public-services lobby with services from six agencies; Commons file description: "a social enterprise hawker centre
//   located in a mixed use community..." -- a polyclinic is NOT claimed.
//
// Images downloaded and visually inspected; licences from Commons metadata:
// Vakil Bathhouse Shiraz (Mostafameraji, 14 Apr 2009, CC0), Behesht-e Zahra (Mostafameraji, 9 Mar 2017, CC BY-SA 4.0),
// Kahrizak sign (Amin Yari / MOJ news agency, 7 Apr 2020, CC BY 4.0), Sun City DEVCO Model #1 (Marine 69-71, 21 Aug 2015,
// CC BY-SA 4.0), two aerial views titled "Sun City, Arizona" (Ken Lund, 2 Feb 2006, CC BY-SA 2.0), Hawker Centre @ Our Tampines
// Hub (Kbseah, 23 Aug 2025, CC BY-SA 4.0), View of Tampines Hub (FN-082, 16 Dec 2024, CC BY-SA 4.0).
// Run with: MONGODB_URI="..." node scripts/seed_life_cycle.js
const mongoose = require('mongoose');

const h = (text) => ({ type: 'heading', text });
const p = (text) => ({ type: 'paragraph', text });
const img = (url, caption) => ({ type: 'image', url, caption });

const W = 'https://upload.wikimedia.org/wikipedia/commons/';
const th = (path, file) => W + 'thumb/' + path + '/' + file + '/1280px-' + file;

const article = {
  title: 'زبان الگو، الگوی شماره ۲۶: «چرخه‌ی زندگی» — محله‌ای که همه‌ی سن‌ها در آن جا دارند',
  slug: 'zaban-olgo-book26-charkhe-zendegi',
  excerpt:
    'الگوی بیست‌وششم «زبان الگو» می‌گوید هر محله باید از نوزاد تا سالمند همه‌ی سن‌ها را در خود داشته باشد، با مکان‌هایی برای هر دوره و برای گذر از یک دوره به دوره‌ی بعد. از گرمابه‌ی ایرانی و بهشت‌زهرای حاشیه‌ی تهران تا شهرک‌های بازنشستگی آریزونا و «کامپونگ ادمیرالتی» و «هاب تمپینز» در سنگاپور.',
  category: 'معماری و شهرسازی',
  coverEmoji: '🔄',
  author: 'هادی عطایی', // gets the author box + Person schema (lib/authors.js)
  status: 'published',
  content: [
    p('الگوی بیست‌وششم کتاب «زبان الگو» از یک پرسش ساده شروع می‌کند: اگر بخواهیم در یک محله از کودکی تا پیری زندگی کنیم، آن محله چه چیزهایی باید داشته باشد؟ الگوهای ۱۲ و ۱۴ («اجتماع هفت‌هزارنفری» و «محله‌ی قابل‌شناسایی») واحد اجتماع را مشخص کرده بودند؛ الگوی ۲۶ می‌گوید در آن واحد چه کسانی باید باشند.'),

    h('الگو چه می‌گوید؟'),
    p('الکساندر الگو را با همان سطرهای معروف شکسپیر باز می‌کند: «همه‌ی دنیا یک صحنه است…» و هر آدم در عمر خود هفت نقش بازی می‌کند، از نوزاد تا پیرمرد. بعد دو استدلال می‌آورد. اول اینکه چرخه‌ی زندگی یک واقعیت روان‌شناختی است. او به اریک اریکسون ارجاع می‌دهد که هشت مرحله را شمرده است و هر مرحله مسئله‌ی خودش را دارد: اعتماد در برابر بی‌اعتمادی (نوزاد)، خودمختاری (کودک خردسال)، ابتکار (کودک)، سخت‌کوشی (نوجوان)، هویت (جوانی)، صمیمیت (جوان بزرگ‌سال)، «زایندگی» یعنی ساختن و پروراندن (بزرگ‌سالی) و در آخر یکپارچگی در برابر نومیدی (پیری).'),
    p('دوم اینکه رشد از یک مرحله به مرحله‌ی بعد خودکار نیست و بدون جامعه‌ای که چرخه‌ی کامل را در خود داشته باشد اتفاق نمی‌افتد. الکساندر نشان می‌دهد این رابطه دوطرفه است: نوزاد از والدین اعتماد می‌گیرد، ولی خودش هم والدین را به بزرگ‌سالیِ «زاینده» می‌رساند. همین رد و بدل بین پیر و جوان، نوجوان بزرگ‌تر و کوچک‌تر، و بقیه‌ی سن‌ها هم هست؛ و برای اینکه اتفاق بیفتد باید مدرسه و مهدکودک و خانه و قهوه‌خانه و ورزشگاه و کارگاه و باغ و گورستان در دسترس باشد.'),
    p('او در متن می‌گوید این تعادل شکسته است. به جای جامعه‌هایی با چرخه‌ی کامل، «دهکده‌های بازنشستگی، حومه‌های خوابگاهی، فرهنگ نوجوانان، گتوهای بیکاران، شهرک‌های دانشگاهی، گورستان‌های بزرگ و شهرک‌های صنعتی» داریم. و یک نکته‌ی دوم: فقط وجود همه‌ی سن‌ها کافی نیست؛ جامعه باید گذار از یک دوره به دوره‌ی بعد را هم با جشن و مراسم و مکان مشخص کند، وگرنه آدم‌ها، به تعبیر خودش، مثل زنی شصت‌ساله می‌شوند که روی چین‌های صورتش ماتیک قرمز می‌زند و به چیزی که هیچ‌وقت کامل نداشته چنگ می‌زند.'),
    p('نتیجه‌ی الگو این است: مطمئن شوید چرخه‌ی کامل زندگی در هر اجتماع حاضر و متعادل است؛ از نوزاد تا پیر، با همه‌ی مکان‌هایی که هر مرحله لازم دارد و همه‌ی مکان‌هایی که گذار بین مراحل را نشان می‌دهند. الکساندر صادقانه اضافه می‌کند که این الگو «فقط نشانه‌ی کاری است که باید انجام شود» و هر اجتماع باید خودش بسنجد توازنش کجا به هم خورده.'),

    h('ایران: محله‌ای که همه‌ی دوره‌ها را در خود داشت'),
    p('محله‌ی قدیمی ایرانی، بدون اینکه کسی اسم الگو رویش بگذارد، تا حد زیادی همین چرخه را در پیاده‌روی چند دقیقه‌ای داشت: مکتب‌خانه و مسجد برای بچه‌ها، بازارچه برای کار و خرید، گرمابه و آب‌انبار برای رفت‌وآمد روزانه، و خانه‌های حیاط‌دار که اغلب چند نسل را کنار هم نگه می‌داشت. این تصویر کلی است و از رسم یا محله‌ی مشخصی نام نمی‌برم؛ مدرکی از یک محله‌ی تاریخی مشخص هم در دست ندارم.'),
    img(th('a/af', 'Vakil_Bathhouse_in_Shiraz_Fars_Province_Iran_Mustafa_Meraji_2009_12.jpg'), 'نمونه‌ای از گرمابه‌ی ایرانی: حمام وکیل شیراز، از مجموعه‌ی دوره‌ی کریم‌خان زند. گرمابه از مکان‌های همگانی روزمره‌ی شهر ایرانی بود. عکس: Mostafameraji، ویکی‌مدیا کامنز، CC0 (۲۰۰۹)'),

    h('تهران امروز: وقتی سن‌ها از هم جدا می‌شوند'),
    p('تهران امروز چرخه‌اش را جداجدا گذاشته است. بهشت‌زهرا، بزرگ‌ترین گورستان ایران، در ۸ تیر ۱۳۴۹ (۲۹ ژوئن ۱۹۷۰) در جنوب کلان‌شهر تهران افتتاح شد؛ ۵۳۴ هکتار است و حدود ۱٫۶ میلیون قبر دارد، و مترو خط ۱ به آن می‌رسد. یعنی مرحله‌ی آخر زندگی امروز در یک نقطه‌ی بزرگ و دور از محله‌ها جمع شده است (این اعداد از ویکی‌پدیا است). نمی‌گویم همیشه چنین بوده؛ فقط می‌گویم امروز چنین است.'),
    img(th('4/4a', 'Beheshte_Zahra_Cemetery_27.jpg'), 'یکی از خیابان‌های قطعه‌ها در بهشت‌زهرا، با ردیف‌های درختان کاج. عکس: Mostafameraji، ویکی‌مدیا کامنز، CC BY-SA 4.0 (۲۰۱۷)'),
    p('نگهداری از سالمندان و معلولان هم در بسیاری از موارد به مرکزهای مخصوص سپرده می‌شود. آسایشگاه خیریه‌ی کهریزک، در جنوب تهران، روی تابلوی ورودی‌اش «تأسیس ۱۳۵۱» و «مرکز نگهداری، درمان و آموزش معلولین و سالمندان» نوشته است. من از کار این مرکز چیزی نمی‌دانم جز آنچه روی تابلو است و آن را نمونه‌ی ایرادی نمی‌دانم؛ فقط نشان می‌دهد الگوی «جدا کردن مرحله‌ی آخر» در تهران هم هست.'),
    img(th('8/8f', 'Kahrizak_Charity_Sanatorium_2020-04-07_01.jpg'), 'ورودی آسایشگاه خیریه‌ی کهریزک (تابلو: «تأسیس ۱۳۵۱»)، هنگام ضدعفونی در دوران کرونا. عکس: Amin Yari، خبرگزاری موج، ویکی‌مدیا کامنز، CC BY 4.0 (فروردین ۱۳۹۹)'),
    p('ترکیب سنی ایران هم دارد عوض می‌شود. طبق سرشماری ۱۳۹۵، ۶٫۱٪ جمعیت (۴٬۸۷۱٬۵۱۸ نفر) ۶۵ ساله یا بیشتر بودند و ۲۴٪ زیر ۱۵ سال. نرخ باروری کل، طبق برآوردهای سازمان ملل، از ۲٫۰۷ در ۱۳۹۵ به ۱٫۶۹ در ۱۴۰۰ رسیده و آمار ثبتی از ۱٫۴۴ در سال ۲۰۲۴ و ۱٫۳۵ در ۲۰۲۵ حرف می‌زند (این اعداد را همان‌طور که منتشر شده‌اند نقل می‌کنم و مستقل تأیید نکرده‌ام). یعنی ظرف چند دهه، محله‌های ما هم دارند از «پر از بچه» به «پر از آدم‌های میانسال و سالمند» نزدیک می‌شوند، و این پرسش را جدی‌تر می‌کند که این محله‌ها برای هر دو طرف جا دارند یا نه.'),

    h('حومه‌ی آمریکایی: شهرک‌هایی که برای یک سن ساخته شدند'),
    p('حومه‌ی آمریکایی در بخشی از موارد قاعده‌ی این الگو را عمداً نقض کرده است: یک محله، یک سن. روشن‌ترین نمونه‌اش «شهرک بازنشستگی» است که بر اساس سن ساخته می‌شود. بیست سال در حومه‌های آمریکا زندگی کرده‌ام و این الگو را از نزدیک می‌شناسم؛ ولی در ادامه فقط به چیزهایی می‌پردازم که مستند هستند.'),
    p('داستان از ۱۹۵۴ شروع می‌شود، وقتی شهرک یانگ‌تاون در آریزونا ساخته شد؛ به‌گفته‌ی منابع، اولین شهرک برنامه‌ریزی‌شده‌ی مخصوص بازنشسته‌ها در آمریکا. یکی از چکیده‌های دانشگاهی می‌گوید یانگ‌تاون اولین طرحی بود که حداقل سن (آن‌موقع ۶۵ سال) و ممنوعیت سکونت دائمی بچه‌ها را در قاعده‌اش گذاشت. بعدها، دادستان کل آریزونا (گرانت وودز) حکم کرد این مقررات قابل‌اجرا نیست و یانگ‌تاون سال ۱۹۹۹ محدودیت سنی را لغو کرد (یک منبع از ۱۹۹۸ حرف می‌زند).'),
    p('اما نمونه‌ی مشهور، سان‌سیتی است. شرکت دل وب زمین را در ژوئن ۱۹۵۹ خرید و سان‌سیتی را روز ۱ ژانویه‌ی ۱۹۶۰ با پنج مدل خانه، یک مرکز خرید، یک مرکز تفریحی و یک زمین گلف افتتاح کرد. روز افتتاح حدود صدهزار نفر آمدند، یعنی حدود ده برابر پیش‌بینی، و سان‌سیتی به جلد مجله‌ی تایم رسید.'),
    img(th('d/de', 'Sun_City-Sun_City_DEVCO_Model_-1-1959.JPG'), 'یکی از خانه‌های نمونه‌ی اولیه‌ی سان‌سیتی، ساخته‌ی ۱۹۵۹، که امروز موزه‌ی «Del Webb Sun Cities» است. عکس: Marine 69-71، ویکی‌مدیا کامنز، CC BY-SA 4.0 (۲۰۱۵)'),
    p('امروز، طبق سرشماری ۲۰۲۰، سان‌سیتی ۳۹٬۹۳۱ نفر جمعیت دارد، میانه‌ی سن ساکنانش ۷۲٫۶ سال است و ۷۵٫۷٪ آن‌ها ۶۵ ساله یا بیشترند. این یعنی ساکنان جوان‌تر در آن بسیار کم‌اند. و ماجرا فقط ترکیب سنی نیست: انجمن صاحبان خانه‌های سان‌سیتی برای کم‌کردن مالیات تلاش کرد منطقه را از هر ناحیه‌ی آموزشی بیرون نگه دارد (به‌گفته‌ی منابعی که دیدم)، و نتیجه این شد که سان‌سیتی ناحیه‌ی آموزشی ندارد و دانش‌آموزانش، از کلاس اول تا دوازدهم، در مدرسه‌های ناحیه‌های همسایه درس می‌خوانند. یعنی مدرسه، که قلب یک محله است، در خود شهرک جایی ندارد.'),
    img(th('4/47', 'Sun_City%2C_Arizona_%28101300589%29.jpg'), 'نمای هوایی با عنوان «Sun City, Arizona»: خیابان‌های منحنی پشت‌سرهم و مراکز خرید در کنار شاهراه‌ها. عکس: Ken Lund، ویکی‌مدیا کامنز، CC BY-SA 2.0 (۲۰۰۶)'),
    img(th('2/29', 'Sun_City%2C_Arizona_%28101300784%29.jpg'), 'نمای هوایی دیگر از همان منطقه، با دایره‌های متحدالمرکز خیابان‌های مسکونی و چند دریاچه (بخشی از عکس ممکن است شهرک‌های همسایه باشد). عکس: Ken Lund، ویکی‌مدیا کامنز، CC BY-SA 2.0 (۲۰۰۶)'),
    p('برای انصاف: ساکنان سان‌سیتی را کسی مجبور نکرده و بسیاری شاید دوستش داشته باشند؛ بازنشسته‌هایی که اینجا آرامش و گلف و همسن‌وسال‌هایشان را پیدا می‌کنند. انتقاد الکساندر هم از آدم‌های یک شهرک نیست، از مجموع الگوست: وقتی هر سن در جای خودش جدا شود، بچه‌ها پیری را نمی‌بینند، سالمندها کودکی را نمی‌بینند و رد و بدل دوطرفه‌ای که اریکسون و الکساندر لازمش می‌دانند اتفاق نمی‌افتد.'),

    h('سنگاپور: ساختمانی که همه‌ی سن‌ها را زیر یک سقف جمع کرد'),
    p('نمونه‌ی زنده‌ی این الگو را در سنگاپور می‌شود دید، منطقه‌ای که تا اینجا در این مجموعه نیامده بود. «کامپونگ ادمیرالتی» پروژه‌ی سازمان مسکن و توسعه‌ی سنگاپور (HDB) است که دفتر WOHA طراحی کرده و ۱۲ می ۲۰۱۸ رسماً افتتاح شد. ساختمانی یازده‌طبقه است با دو بلوک مسکونی و حدود ۱۰۰ واحد استودیویی برای سالمندان، و در طبقه‌های پایین میدان اجتماعی، داروخانه، یک سالن غذاخوری ۹۰۰ نفره (hawker centre)، مرکز پزشکی ادمیرالتی (طبقه‌های سه و چهار، به‌دست بیمارستان خو تک پوات) و در طبقه‌ی نهم یک باغ اجتماعی. طبق گزارش‌ها این اولین پروژه‌ی عمومی سنگاپور است که مهدکودک و مرکز سالمندان را کنار هم گذاشته است. در ۲۰۱۸ جایزه‌ی «ساختمان سال جهان» جشنواره‌ی جهانی معماری را از میان ۵۳۵ پروژه از ۵۷ کشور برد.'),
    p('برای این پروژه عکس آزادی روی ویکی‌مدیا کامنز پیدا نکردم، پس از پروژه‌ی خواهرش، «هاب تمپینز»، عکس آورده‌ام که همین منطق را در مقیاسی بزرگ‌تر دارد. هاب تمپینز ۶ اوت ۲۰۱۷ رسماً افتتاح شد؛ هفت‌طبقه روی ۵٫۳ هکتار زمین، با هزینه‌ی ۵۰۰ میلیون دلار سنگاپور و بر اساس نظر ۱۵ هزار ساکن اطراف. به جای استادیوم و سالن ورزش و استخر و دفتر HDB و کتابخانه‌ی قدیمی که هر کدام جداگانه بودند، یک ساختمان نشسته که شش استخر، کتابخانه، زمین بازی، یک میدان شهری و مرکز خدمات عمومی ۲۴ ساعته با خدمات شش سازمان دارد. ساختمان یک «سالن غذاخوری اجتماعی» (social enterprise hawker centre) هم دارد که در عکس زیر بچه و بزرگ‌سال در آن غذا می‌خورند.'),
    img(th('3/3e', 'The_Hawker_Centre_%40_Our_Tampines_Hub%2C_food_stalls.jpg'), 'سالن غذاخوری (Hawker Centre) هاب تمپینز؛ بچه‌ها و بزرگ‌سال‌ها در یک فضا. عکس: Kbseah، ویکی‌مدیا کامنز، CC BY-SA 4.0 (۲۰۲۵)'),
    img(th('7/79', 'View_of_Tampines_Hub_202412.jpg'), 'فضای داخلی هاب تمپینز با میدان و صحنه‌ی رویداد در طبقه‌ی همکف و راه‌پله‌های متحرک. عکس: FN-082، ویکی‌مدیا کامنز، CC BY-SA 4.0 (۲۰۲۴)'),
    p('و باز برای انصاف: این‌ها پروژه‌های دولتی و بزرگ‌اند و هنوز همه‌ی چرخه‌ی الکساندر را نشان نمی‌دهند. کامپونگ ادمیرالتی فقط حدود صد واحد دارد و برای سالمندان است؛ هاب تمپینز خانه نیست و محل زندگی نیست، مجموعه‌ی خدمات است. ولی هر دو یک کار مهم می‌کنند: مکان‌های روزمره‌ی نسل‌های مختلف را یک‌جا و همجوار می‌گذارند تا رد و بدل بین‌شان اتفاق بیفتد، نه اینکه مثل سان‌سیتی از اول جدایشان کنند.'),

    h('پیامد برای زندگی کودکان'),
    p('کودکی که پیری را از نزدیک نمی‌بیند، آن را جز در تصویر نمی‌شناسد. در محله‌ای با چرخه‌ی کامل، کودک پدربزرگ و مادربزرگ همسایه را می‌شناسد، دیدنشان و کمک به آن‌ها را تجربه می‌کند، و همین به او چیزی می‌دهد که الکساندر اسمش را اعتماد و ابتکار می‌گذارد.'),
    h('پیامد برای زندگی بزرگ‌سالان و سالمندان'),
    p('برای بزرگ‌سال، «زایندگی» یعنی چیزی را پروراندن، و بچه‌ها و جوان‌ترها نزدیک‌ترین موضوع‌اند. برای سالمند، ماندن در محله یعنی ماندن در جریان زندگی، نه جداشدن در نقطه‌ای دور. طرح‌هایی مثل کامپونگ ادمیرالتی دقیقاً روی همین نقطه کار می‌کنند.'),
    h('پیامد برای زندگی اجتماعی'),
    p('الکساندر می‌گوید این الگو بیش از آنکه دستور ساختمانی باشد، یک «راهنمای اصلی» برای رشد اجتماع است: هر پروژه، از اضافه‌کردن یک اتاق تا ساختن یک کلینیک یا جاده، یا به این توازن کمک می‌کند یا آسیب می‌زند. برای تهران یعنی هر بار که مهدکودک بسته می‌شود، یا سالمندی به آسایشگاهی دور می‌رود، یا برج جدیدی فقط برای یک گروه سنی ساخته می‌شود، همین پرسش را باید پرسید.'),

    h('نتیجه'),
    p('الگوی ۲۶ می‌گوید اجتماع خوب جایی است که همه‌ی سن‌ها و همه‌ی گذارها در آن جا دارند. محله‌ی قدیمی ایرانی این را به‌صورت طبیعی داشت؛ تهران امروز بخش‌هایش را از هم جدا کرده، و حومه‌ی آمریکایی آن را به‌صورت رسمی تکه‌تکه کرده است. سنگاپور نشان می‌دهد می‌شود چنین چرخه‌ای را حتی در شهر خیلی متراکم و با مداخله‌ی برنامه‌ریزی دولت دوباره کنار هم گذاشت.'),
    p('برای ادامه‌ی همین مسیر، الگوی [دسترسی به آب (۲۵)](/articles/zaban-olgo-book25-dastresi-be-ab) و [مکان‌های مقدس (۲۴)](/articles/zaban-olgo-book24-mahalhaye-moghaddas) را هم ببینید. و اگر دنبال محله‌ای هستید که همه‌ی سن‌ها در آن زندگی می‌کنند، [آگهی‌های خانه‌داده](/properties) را برحسب محله ببینید.'),
    p('———'),
    p('هادی عطایی — ۲ آبان ۱۴۰۵'),
  ],
};

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  const createdAt = new Date('2026-10-24T06:00:00.000Z'); // later than book25 (2026-10-19T06:00:00Z)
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
