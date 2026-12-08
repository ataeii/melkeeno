// Publishing a listing costs LISTING_PRICE_TOMAN, paid online through the
// gateway (lib/zarinpal.js); a paid listing goes live automatically and stays up
// LISTING_DAYS days. NEXT_PUBLIC_ so the form can show the price -- rebuild after
// changing it. Unset means online payment is not available yet.
export const LISTING_DAYS = 30;
export const LISTING_PRICE_TOMAN = Number(process.env.NEXT_PUBLIC_LISTING_PRICE_TOMAN) || 0;

// Free-launch switch. In .env.production set NEXT_PUBLIC_LISTING_FREE_UNTIL to
//   YYYY-MM-DD  -> publishing is free through the end of that day (Tehran time)
//   always      -> free until the variable is removed
//   (unset)     -> paid through the gateway (the default)
// It is a NEXT_PUBLIC_ variable, so the site must be rebuilt after changing it;
// the date comparison itself happens at request time.
const FREE_UNTIL = (process.env.NEXT_PUBLIC_LISTING_FREE_UNTIL || '').trim();

export function listingIsFree(now = new Date()) {
  if (!FREE_UNTIL) return false;
  if (FREE_UNTIL === 'always') return true;
  const end = new Date(`${FREE_UNTIL}T23:59:59+03:30`);
  return !Number.isNaN(end.getTime()) && now <= end;
}

// Last free day as a Date, or null when the offer has no end date / is off.
export function freeUntilDate() {
  if (!FREE_UNTIL || FREE_UNTIL === 'always') return null;
  const end = new Date(`${FREE_UNTIL}T12:00:00+03:30`);
  return Number.isNaN(end.getTime()) ? null : end;
}
