// Single source of truth for what the site charges, shown on /pricing, /terms and
// the listing form. (lib/agent.js keeps its own AGENT_PRICE_TOMAN for the checkout;
// keep the two equal.)
export const PRICES = {
  listing: { toman: 100000, days: 30 },
  assistant: { toman: 100000, days: 30, freeInquiries: 3 },
};

// Public contact details for the pricing/terms pages. Set in .env.production
// (NEXT_PUBLIC_*), rebuild; blank values are simply not shown.
export const CONTACT = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || '',
};

export const toFa = (n) => Number(n).toLocaleString('fa-IR');
