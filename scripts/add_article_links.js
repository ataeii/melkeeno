// Appends a closing paragraph with internal links to published articles that have none:
// - architecture / pattern-language articles: pointer to the listings map and rentals
// - the buyer/seller guides + materials article: "read next" links to two related guides + the map
// Idempotent: skips any article whose content already has a [label](/path) link.
// Run: MONGODB_URI=... node scripts/add_article_links.js [--dry]
const mongoose = require('mongoose');
const DRY = process.argv.includes('--dry');

const A = 'chegune-khane-ra-be-behtarin-gheymat-bforoshim', B = 'chegune-monaseb-tarin-khane-ra-peyda-konim',
  C = 'cheghadr-az-daramad-kharj-ejare-shavad', D = 'anvae-vam-maskan-1405',
  E = 'zamin-baraye-farzandan-motevalled-bad-az-1400', F = 'chegune-az-sedaghat-moshaver-amlak-motmaen-shavim',
  G = 'chegune-az-monasb-boodan-gheymat-khane-motmaen-shavim', H = 'nokat-agahi-khane-baraye-forosh-ya-ejare',
  I = 'aya-khane-estakhrdar-bekharim', J = 'nour-kafi-dar-khane-cheghadr-mohem-ast',
  K = 'kharid-aparteman-jonubi-nokat-nour-tarahi', M = 'gerani-masaleh-sakhtemani-mehr-1405';
const related = { [A]: [G, H], [B]: [G, J], [C]: [D, B], [D]: [C, G], [E]: [D, M], [F]: [G, A], [G]: [F, B],
  [H]: [A, G], [I]: [J, G], [J]: [K, B], [K]: [J, G], [M]: [G, D] };

const ARCH = new Set(['معماری و شهرسازی', 'زندگی شهری', 'دکوراسیون']);
const NEIGH = new Set(['bolvar-abouzar-tehran', 'entekhab-mahalle-monaseb']);
const SKIP = new Set(['cuba-keshavarzi-shahri-tarikhcheh', 'keshavarzi-fazaye-koochak-shahri-kuba']);
const hasLink = (a) => (a.content || []).some((b) => /\]\(\//.test(b.text || '') || (b.items || []).some((i) => /\]\(\//.test(i)));

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  const all = await col.find({ status: 'published' }, { projection: { slug: 1, title: 1, category: 1, content: 1, section: 1 } }).toArray();
  const title = Object.fromEntries(all.map((a) => [a.slug, a.title]));
  let n = 0;
  for (const a of all) {
    if (hasLink(a) || SKIP.has(a.slug)) continue;
    let text = null;
    if (related[a.slug]) {
      const [x, y] = related[a.slug];
      if (!title[x] || !title[y]) { console.log('missing related for', a.slug); continue; }
      text = `بیشتر بخوانید: [${title[x]}](/articles/${x}) · [${title[y]}](/articles/${y}). برای دیدن قیمت‌های واقعی هر محله، [نقشه‌ی ملک‌های خانه‌دِه](/properties) را باز کنید.`;
    } else if (
      !a.section && !NEIGH.has(a.slug) && !(a.slug || '').startsWith('mahalle-') &&
      ((a.slug || '').startsWith('zaban-olgo') || ARCH.has(a.category))
    ) {
      text = 'اگر در حال انتخاب خانه یا محله‌اید، این ایده‌ها را روی ملک‌های واقعی بسنجید: [نقشه‌ی ملک‌های برای فروش](/properties) و [ملک‌های اجاره](/properties/rent) در خانه‌دِه.';
    }
    if (!text) continue;
    n++;
    console.log(DRY ? 'would add:' : 'adding:', a.slug);
    if (!DRY) await col.updateOne({ _id: a._id }, { $push: { content: { type: 'paragraph', text } } });
  }
  console.log('total', n);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
