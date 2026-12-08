// Runs daily via server crontab (same pattern as daily_article.js -- logs to
// stdout, crontab redirects to a file we can actually read; this is NOT a
// cloud routine, since that approach silently failed for the daily article
// job previously).
//
// Source: our own scraper API (see below); forsatnet is no longer used.
// sourced from the construction materials sellers' union (اتحادیه صنف
// فروشندگان مصالح ساختمانی), not a one-off news article. Two pages: the
// general construction-materials page (cement/gypsum/brick/block) and the
// steel page (rebar). Sand/gravel was deliberately dropped -- no reliably
// daily-updating single source was found for it.
//
// Usage: cd /var/www/melkeeno && node scripts/update_material_prices.js
'use strict';
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

function loadEnv(file) {
  const content = fs.readFileSync(file, 'utf8');
  for (const line of content.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
loadEnv(path.join(__dirname, '..', '.env.production'));

const MaterialPriceSchema = new mongoose.Schema(
  {
    category: { type: String, enum: ['cement', 'rebar', 'brick', 'block', 'gypsum'], required: true },
    name: { type: String, required: true },
    spec: String,
    price: { type: Number, required: true },
    sourceUrl: String,
    fetchedAt: { type: Date, required: true },
  },
  { timestamps: true }
);
const MaterialPrice = mongoose.models.MaterialPrice || mongoose.model('MaterialPrice', MaterialPriceSchema);

// price.forsatnet.ir stopped publishing prices in Oct 2026 ("coming soon" pages), so this job
// now derives the headline prices from our own seller-comparison data (scraper API,
// table material_offers, refreshed daily at 03:30 UTC by update_material_offers.py).
// Per category we publish the best-covered items at their MEDIAN price across sellers
// (the median is robust to the odd wholesale/stale outlier).
const SCRAPER_API = process.env.SCRAPER_API_URL || 'http://localhost:8000';
const CATEGORIES = ['cement', 'gypsum', 'brick', 'block', 'rebar'];
const PER_CATEGORY = 6;
const MIN_SELLERS = 3;

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed for ${url}: ${res.status}`);
  return res.json();
}

async function scrapeCategory(category, fetchedAt) {
  const data = await fetchJson(`${SCRAPER_API}/api/materials/${category}?min_sellers=${MIN_SELLERS}&limit=${PER_CATEGORY}`);
  let list = data.items || [];
  if (list.length < 3) {
    // Thin coverage (e.g. brick): relax to 2 sellers rather than show an empty category.
    list = (await fetchJson(`${SCRAPER_API}/api/materials/${category}?min_sellers=2&limit=${PER_CATEGORY}`)).items || [];
  }
  return list.slice(0, PER_CATEGORY).map((it) => ({
    category,
    name: it.label,
    spec: `${it.unit_label} · میانه‌ی ${it.n_sellers} فروشنده`,
    price: it.median_price,
    sourceUrl: `https://khanedade.ir/materials/${category}/${encodeURIComponent(it.key)}`,
    fetchedAt,
  }));
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not found in .env.production');
  console.log(`[${new Date().toISOString()}] starting material price update`);

  const fetchedAt = new Date();
  const items = (await Promise.all(CATEGORIES.map((c) => scrapeCategory(c, fetchedAt)))).flat();

  if (items.length === 0) {
    throw new Error('Scrape produced zero items -- comparison API returned nothing, aborting without touching DB');
  }

  const counts = items.reduce((acc, i) => {
    acc[i.category] = (acc[i.category] || 0) + 1;
    return acc;
  }, {});
  console.log('scraped counts:', counts);

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('connected to MongoDB');

  await MaterialPrice.deleteMany({});
  await MaterialPrice.insertMany(items);
  console.log(`SUCCESS: replaced material prices with ${items.length} fresh items`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('FAILED:', err.message);
  console.error(err.stack);
  process.exitCode = 1;
});
