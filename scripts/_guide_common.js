// Shared helpers for the Tehran neighborhood-guide seed scripts (batch 4 onward).
// Convention (same as batch 2/3): original paraphrase, facts cross-checked, NO invented prices,
// attribution/hedges where sources disagree, closing paragraph points to live listings.
const mongoose = require('mongoose');

const h = (text) => ({ type: 'heading', text });
const p = (text) => ({ type: 'paragraph', text });
const img = (url, caption) => ({ type: 'image', url, caption });

const closing = (name, extra = '') =>
  p(
    `اگر دنبال خانه در ${name} هستید، ملک‌های واقعی را در [نقشه‌ی ملک‌های برای فروش](/properties) و [ملک‌های اجاره](/properties/rent) ببینید؛ قیمت‌ها زود تغییر می‌کنند و عددی که امروز در یک مقاله بخوانید فردا قدیمی است. ${extra}برای اینکه بدانید کدام محله به شما می‌خورد، [راهنمای انتخاب محله‌ی مناسب](/articles/entekhab-mahalle-monaseb) را هم بخوانید.`
  );

async function seed(articles, { day = 17, startMinute = 0 } = {}) {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  let n = 0;
  for (const a of articles) {
    const createdAt = new Date(Date.UTC(2026, 9, day, 0, startMinute + n * 3, 0));
    n++;
    await col.updateOne(
      { slug: a.slug },
      { $set: { category: 'راهنمای خرید', status: 'published', ...a, createdAt, updatedAt: createdAt } },
      { upsert: true }
    );
    console.log('upserted:', a.slug);
  }
  await mongoose.disconnect();
}

module.exports = { h, p, img, closing, seed };
