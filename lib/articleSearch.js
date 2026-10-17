import { toEnglishDigits } from '@/lib/digits';

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Persian text arrives in several spellings (Arabic ي/ك, ZWNJ vs space,
// Persian vs ASCII digits). Each search term becomes a regex that treats the
// variants as equal, so «کیلید», «كيليد» and «می خرم» / «می‌خرم» all match.
function termRegex(term) {
  let out = '';
  for (const ch of escapeRe(toEnglishDigits(term))) {
    if (ch === 'ی' || ch === 'ي') out += '[یي]';
    else if (ch === 'ک' || ch === 'ك') out += '[کك]';
    else if (ch === '‌' || ch === ' ') out += '[\\u200c ]';
    else if (/[0-9]/.test(ch)) out += `[${ch}${'۰۱۲۳۴۵۶۷۸۹'[ch]}]`;
    else out += ch;
  }
  return new RegExp(out);
}

export const parseQuery = (raw) =>
  String(raw || '')
    .replace(/[‌]/g, '‌')
    .trim()
    .slice(0, 80)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);

// Every term must appear somewhere in the title, excerpt or body.
export function articleSearchFilter(terms) {
  return {
    status: 'published',
    $and: terms.map((t) => {
      const re = termRegex(t);
      return { $or: [{ title: re }, { excerpt: re }, { 'content.text': re }, { 'content.items': re }] };
    }),
  };
}

// Title hits first, then excerpt hits, then body-only; newest first within each.
export function rankArticles(articles, terms) {
  const res = terms.map(termRegex);
  const score = (a) =>
    res.reduce((s, re) => s + (re.test(a.title) ? 4 : 0) + (re.test(a.excerpt) ? 2 : 0), 0);
  return articles
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => y.s - x.s || new Date(y.a.createdAt) - new Date(x.a.createdAt))
    .map((x) => x.a);
}
