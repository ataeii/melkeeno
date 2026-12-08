// ZarinPal gateway (REST v4). Server-only.
//   ZARINPAL_MERCHANT_ID  -- merchant id from the ZarinPal panel (required)
//   ZARINPAL_SANDBOX=1    -- use sandbox.zarinpal.com (no real money)
// Amounts in this app are toman; the gateway takes rials.
const sandbox = process.env.ZARINPAL_SANDBOX === '1';
const HOST = sandbox ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';

export const zarinpalConfigured = () => !!process.env.ZARINPAL_MERCHANT_ID;

async function call(path, body) {
  const res = await fetch(`${HOST}/pg/v4/payment/${path}.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ merchant_id: process.env.ZARINPAL_MERCHANT_ID, ...body }),
    signal: AbortSignal.timeout(20000),
  });
  const j = await res.json().catch(() => ({}));
  // On failure `data` is an empty array and the reason is in `errors`.
  return { data: Array.isArray(j.data) ? {} : j.data || {}, errors: j.errors };
}

// -> { authority, url } for the redirect to the bank page.
export async function requestPayment({ amountToman, description, callbackUrl, mobile }) {
  const { data, errors } = await call('request', {
    amount: amountToman * 10,
    description,
    callback_url: callbackUrl,
    metadata: mobile ? { mobile } : undefined,
  });
  if (data.code !== 100 || !data.authority) {
    throw new Error(`zarinpal request failed: ${JSON.stringify(errors || data)}`);
  }
  return { authority: data.authority, url: `${HOST}/pg/StartPay/${data.authority}` };
}

// -> { ok, refId, cardPan }. 101 means this authority was already verified.
export async function verifyPayment({ authority, amountToman }) {
  const { data, errors } = await call('verify', { authority, amount: amountToman * 10 });
  const ok = data.code === 100 || data.code === 101;
  if (!ok) console.log('[zarinpal] verify failed', JSON.stringify(errors || data));
  return { ok, refId: data.ref_id != null ? String(data.ref_id) : undefined, cardPan: data.card_pan };
}
