// Non-series architecture article (2026-10-24, at the user's request): why entrances to new Tehran apartment buildings
// should be inviting. UNSIGNED (no `author`) -- user's rule: the author box goes only on pattern-language entries and on
// articles he explicitly names.
//
// Source of the Tehran observations: the user's own brief (2026-10-24) -- entrances flush with the facade, no seat, no
// interaction for non-residents; warm brick replaced by cold (black/grey) stone; windows like holes in the wall even in rich
// areas; shrinking yards and parking; economic pressure (window bars, cutting balconies and circulation space that is not
// counted in the sold area); a few good examples exist. These are stated as general observations, NOT statistics, and no
// specific Tehran building is named (none was verified; no freely licensed photo of such facades was found).
//
// Facts from A Pattern Language (iwritewordsgood.com/apl/patterns/apl110.htm, apl112, apl164, apl242 -- read 2026-10-24):
// - 110 Main Entrance: the entrance must be visible as soon as the building is; path to it no longer than ~50 ft along the
//   building; two steps: position and shape so it is clearly visible.
// - 112 Entrance Transition: "if the transition is too abrupt there is no feeling of arrival"; people carry "street behaviour"
//   and need a transition to lose it; Weiss & Bouterline 1962 (orange carpet exhibit); Michael Christiano's experiment (more
//   changes/transitions = more "houseness"; most houselike: approached by a long open sheltered gallery); Cyril Bird 1960
//   (90% of residents said their ~20 ft front gardens were just right or too small, only 15% ever sat in them); Alexander says
//   the pattern "applies to all dwellings including apartments even though it is usually missing from apartments today".
// - 164 Street Windows: street windows work best on 2nd/3rd floors; at ground level keep them high enough to be private
//   (alcove/raised floor, sill ~5 ft); window seats where people pass often.
// - 242 Front Door Bench: a bench outside the front door defines a half-private domain; especially for older people; low wall,
//   planting or tree can do the same.
//
// Images downloaded and visually inspected; licences from Commons metadata:
// Khan-e Boroujerdi, Kashan (David Stanley, 26 Apr 2013, CC BY 2.0), a man sitting on a brownstone stoop in Brooklyn
// (Carolcappetta, 12 Feb 2010, CC BY-SA 4.0; the sitter is deliberately not named in the caption).
// Run with: MONGODB_URI="..." node scripts/seed_entrance_article.js
const mongoose = require('mongoose');

const h = (text) => ({ type: 'heading', text });
const p = (text) => ({ type: 'paragraph', text });
const l = (items) => ({ type: 'list', items });
const img = (url, caption) => ({ type: 'image', url, caption });

const W = 'https://upload.wikimedia.org/wikipedia/commons/';
const th = (path, file) => W + 'thumb/' + path + '/' + file + '/1280px-' + file;

const article = {
  title: 'ورودی ساختمان‌های جدید تهران: چرا ساختمان باید به عابر «سلام» بگوید؟',
  slug: 'vorudi-davat-konande-saakhtemanhaye-jadid-tehran',
  excerpt:
    'در بسیاری از ساختمان‌های مسکونی نوساز تهران، در ورودی هم‌سطح نما و بدون هیچ مکثی است، جایی برای نشستن نیست، سنگ سرد جای آجر گرم را گرفته و پنجره‌ها فقط سوراخ‌اند. «زبان الگو» درباره‌ی ورودی چه می‌گوید و با چند متر مربع و هزینه‌ی کم چه می‌شود کرد؟',
  category: 'معماری و شهرسازی',
  coverEmoji: '🚪',
  status: 'published',
  content: [
    p('از خیابان‌های بسیاری از محله‌های تهران که رد شوید، یک چیز در ساختمان‌های مسکونی نوساز تکرار می‌شود: نما یک سطح صاف و بی‌حرف است و در ورودی همان سطح را قطع می‌کند. نه عقب‌نشستگی دارد، نه سقفی، نه پله‌ای، نه جایی برای ایستادن یا نشستن. ساختمان با رهگذر هیچ رابطه‌ای ندارد؛ فقط ساکن و مهمان از آن عبور می‌کنند و بقیه، همان‌طور که رد می‌شدند، رد می‌شوند. انگار نما می‌گوید: «من و تو به هم ربطی نداریم؛ برو.»'),
    p('این نوشته یک برداشت کلی است، نه آمار؛ استثنا هم کم نیست و چند ساختمان خوب و مهربان در تهران هست. ولی روند عمومی همین است و فقط ورودی نیست: مصالح از آجر گرم به سنگ‌های سرد (گاهی سیاه، گاهی خاکستری) رفته؛ پنجره‌ها حتی در محله‌های مرفه شبیه سوراخی در دیوارند؛ و حیاط‌ها کوچک و کوچک‌تر می‌شوند و جایشان را پارکینگ گرفته. بخشی از این‌ها از فشار اقتصادی می‌آید: نرده‌ی آهنی روی پنجره برای مقابله با دزد، حذف بالکن، و حذف راهروها و فضاهای ارتباطی چون در متراژ فروش حساب نمی‌شوند. ولی بخشی از این فشار را می‌شود با تصمیم‌های بهتر جواب داد، و ورودی، چون فقط چند متر مربع است، جای مناسبی برای شروع است.'),

    h('«زبان الگو» درباره‌ی ورودی چه می‌گوید؟'),
    p('کریستوفر الکساندر در کتاب «زبان الگو» چند الگو را مستقیم به همین موضوع داده است.'),
    p('اول، «ورودی اصلی» (الگوی ۱۱۰). ورودی باید همان لحظه‌ای که ساختمان دیده می‌شود دیده شود و راه رسیدن به آن، در امتداد ساختمان، از حدود ۱۵ متر (۵۰ فوت) بیشتر نشود. کسی نباید دور ساختمان بگردد تا در را پیدا کند. همین که ورودی روشن و پیدا باشد، به گفته‌ی او، بقیه‌ی تصمیم‌های پلان خودشان جا می‌افتند.'),
    p('دوم، «گذار ورودی» (الگوی ۱۱۲)، که دقیقاً مسئله‌ی ما است. الکساندر می‌گوید ساختمانی که ورودی‌اش ناگهانی باز می‌شود حس «رسیدن» ندارد و درونش پناهگاه نمی‌شود. آدم‌ها در خیابان «رفتار خیابانی» دارند و وارد خانه که می‌شوند باید آن را رها کنند؛ برای این کار یک گذار لازم است. او چند شاهد می‌آورد: در یک پژوهش نمایشگاهی (ویس و بوترلین، ۱۹۶۲) مردم نمایشگاهی را که از فرش نارنجی ضخیم رد می‌شدند بیشتر نگه داشت چون فرش «رفتار خیابانی» را از آن‌ها گرفت. در آزمایش مایکل کریستیانو، هر چه ورودی تغییر و گذار بیشتری داشت، آدم‌ها آن را «خانه‌تر» می‌دیدند، و «خانه‌ترین» ورودی همانی بود که از یک ایوان سرپوشیده‌ی بلند به آن می‌رسیدند. و در پژوهش سیریل برد (۱۹۶۰)، ۹۰٪ ساکنان یک مجتمع گفتند حیاط جلوی خانه‌شان، که حدود ۶ متر عمق داشت، درست است یا حتی کوچک است، ولی فقط ۱۵٪ در آن می‌نشستند. یعنی حیاط جلو بیشتر از آنکه برای نشستن باشد، برای تعریف یک قلمرو خصوصی است. و الکساندر صریح می‌گوید این الگو درباره‌ی آپارتمان هم صدق می‌کند، «هرچند امروز معمولاً در آپارتمان‌ها غایب است.»'),
    p('سوم، «نیمکت دم در» (الگوی ۲۴۲): نیمکتی کنار در که نیمه‌خصوصی است، «لبه‌ی دنیای آدم» روی زمین خودش ولی هم‌پوشان با فضای عمومی. الکساندر می‌گوید مهم‌ترین جایش برای سالمندان است که صندلی را دم در می‌کشند تا زندگی خیابان را تماشا کنند. دیوار کوتاه یا گیاه و درخت هم همان قلمرو نیمه‌خصوصی را می‌سازد.'),
    p('و چهارم، «پنجره‌های رو به خیابان» (الگوی ۱۶۴): خیابانی که پنجره ندارد «کور و ترسناک» است. بهترین پنجره‌های خیابانی در طبقه‌های دوم و سوم‌اند؛ در طبقه‌ی همکف باید به‌اندازه‌ی کافی بالا باشند تا خصوصی بمانند، و بهتر است پنجره‌ی نشیمن‌دار (با لبه‌ی نشستنی) در جایی باشد که ساکنان زیاد از آن رد می‌شوند، مثل بالای پله.'),

    h('از آجر گرم تا سنگ سرد'),
    p('ایران خودش چنین گذارهایی داشت. در بسیاری از خانه‌های سنتی، بین کوچه و حیاط یک فضای میانی بود (هشتی یا دالان) که آدم از رفتار کوچه‌ای جدا می‌شد، و گاهی در همان فضا سکوی نشستن بود. خانه‌ی بروجردی‌ها در کاشان که برای دختر یک تاجر فرش در قرن نوزدهم ساخته شد، نمونه‌ی خوبی است: پشت ورودی، یک حیاط و حوض و باغچه هست و پنجره‌ها و درهای چوبی به همین حیاط باز می‌شوند.'),
    img(th('2/2b', 'Khan-e_Boroujerdi_%288906012781%29.jpg'), 'خانه‌ی بروجردی‌ها در کاشان، حیاط و حوض و باغچه؛ مصالح گرم و پنجره‌های چوبی رو به حیاط. عکس: David Stanley، ویکی‌مدیا کامنز، CC BY 2.0 (۲۰۱۳)'),
    p('البته این یک خانه‌ی اشرافی و حیاط‌دار است و نمی‌توان آن را عیناً به آپارتمان بازتولید کرد. ولی اصل آن را می‌شود حفظ کرد: بین خیابان و در یک مکث، و بین سرما و گرما یک مصالح گرم.'),
    p('آن‌طرف دنیا، در بروکلین، همان اصل با یک عنصر ساده اجرا شده است: پله‌ی جلوی در (stoop). نمونه‌ی «نیمکت دم در» است که بدون هیچ نیمکتی ساخته شده: پله‌ها و نرده، خودشان جایی هستند که آدم می‌نشیند، حرف می‌زند و خیابان را تماشا می‌کند و در عین حال روی ملک خود است.'),
    img(th('b/b1', 'Derek_Reese_brownstone_stoop_guitar.jpg'), 'پله‌ی جلوی یک خانه‌ی «براون‌استون» در بروکلین؛ فضایی نیمه‌خصوصی که هم ورودی است و هم جای نشستن. عکس: Carolcappetta، ویکی‌مدیا کامنز، CC BY-SA 4.0 (۲۰۱۰)'),

    h('با چند متر مربع، چه می‌شود کرد؟'),
    p('اینکه فشار اقتصادی و قیمت زمین جدی است، پذیرفتنی است. ولی ورودی چند متر مربع بیشتر نیست، و کارهای زیر در مقایسه با کل ساختمان به نظر من کم‌هزینه‌اند (عدد دقیقی ندارم و هزینه بسته به پروژه فرق می‌کند). این‌ها پیشنهادهای من‌اند و بعضی‌شان مستقیم از الگوها می‌آیند:'),
    l([
      'عقب‌نشینی در ورودی: در را حدود یک تا یک‌ونیم متر از نما عقب ببرید تا یک سرپناه کوچک بسازد (گذار ورودی، الگوی ۱۱۲). بارانی و آفتابی هم فضایی برای ایستادن و گشتن دنبال کلید می‌دهد.',
      'یک نشیمن ثابت: نیمکت یا لبه‌ی دیوار کوتاه (دیوار نشستنی) که بخشی از طراحی باشد، نه چیزی که بعداً اضافه شود (الگوی ۲۴۲). برای سالمندان ساختمان و بچه‌ها و پیک و رهگذر خسته.',
      'مصالح گرم فقط در منطقه‌ی در: حتی اگر نمای اصلی سنگ باشد، دور در و کف و سقف ایوان می‌تواند آجر، چوب یا سنگ روشن و گرم باشد. چیزی که دست آدم و چشم او به آن می‌رسد باید گرم باشد.',
      'نور و گیاه: یک چراغ خوب و یک باغچه‌ی باریک یا گلدان بزرگ، حتی در حیاطی ۱ تا ۱٫۵ متری، ورودی را تعریف می‌کند.',
      'پنجره‌ی رو به خیابان، نه سوراخ: عمق دادن به پنجره (قاب و کاسه‌ی عمیق دور آن)، لبه‌ی نشستنی، و در طبقه‌های دوم و سوم پنجره‌ای که ساکنان بتوانند کنارش بایستند (الگوی ۱۶۴). اگر نرده‌ی همکف لازم است، به‌عنوان بخشی از طراحی نما طراحی شود، نه چیزی که بعداً روی پنجره جوش داده می‌شود.',
      'پارکینگ را از نما جدا کنید: ورودی ماشین‌رو، اگر ممکن است، کنار ورودی آدم‌ها نه جای آن. وقتی نمای همکف همه‌اش درِ پارکینگ است، خیابان «کور» می‌شود.',
    ]),

    h('برای کسی که می‌خواهد آپارتمان بخرد'),
    p('وقتی برای دیدن یک واحد نوساز می‌روید، چند سؤال ساده درباره‌ی ورودی بپرسید: آیا ورودی از خیابان پیداست؟ جایی هست که زیر بارانی بایستید؟ جایی برای نشستن هست؟ پنجره‌ها از بیرون چه حسی می‌دهند؟ مصالحی که دست و چشم به آن می‌رسد گرم‌اند؟ جواب این‌ها روی حال‌وهوای زندگی روزمره‌ی شما در ساختمان اثر دارد، و ورودی همان جایی است که هر بار از آن رد می‌شوید.'),

    h('جمع‌بندی'),
    p('ساختمان فقط داخلش نیست؛ لبه‌ی خیابانش هم بخشی از شهر است. ورودی دعوت‌کننده خرج زیادی ندارد و چند متر مربع جا می‌خواهد، ولی ساختمان را از یک دیوار به یک همسایه تبدیل می‌کند. اگر معمار و سازنده‌ی یک ساختمان نوساز تهران این چند تصمیم را از اول بگیرند، ساختمان به خیابان «سلام» می‌گوید.'),
    p('برای ادامه‌ی همین موضوع، [اصول طراحی آپارتمان در تهران](/articles/osul-tarahi-apartman-tehran) را هم ببینید. و برای جست‌وجوی خانه، [آگهی‌های خانه‌داده](/properties) را برحسب محله ببینید.'),
  ],
};

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  const createdAt = new Date('2026-10-24T12:00:00.000Z'); // later than book26 (2026-10-24T06:00:00Z)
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
