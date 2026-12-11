// Tells the owner on Telegram when the GapGPT key stops working because credit/quota ran out
// (or the key was rejected). Best effort and throttled: at most one message per kind every 3 hours.
import { notifyAdmin } from '@/lib/telegram';

const COOLDOWN = 3 * 3600e3;
const last = new Map();

export function classifyLLMFailure(status, body = '') {
  const b = String(body).toLowerCase();
  const money = /insufficient|quota|balance|credit|billing|payment|exceeded your|اعتبار|موجودی|شارژ/.test(b);
  if (status === 402) return 'credit';
  if (status === 401 || status === 403) return money ? 'credit' : 'key';
  if (status === 429 && money) return 'credit';
  return null; // ordinary rate limits, timeouts and 5xx are not worth a ping
}

const TEXT = {
  credit: '⚠️ <b>اعتبار GapGPT تمام شده است</b>\nخانه‌یار و جستجوی هوشمند موقتاً بدون هوش مصنوعی کار می‌کنند. لطفاً حساب را شارژ کنید.',
  key: '🔑 <b>کلید GapGPT رد شد</b>\nکلید منقضی یا غیرفعال شده است؛ خانه‌یار و جستجوی هوشمند بدون هوش مصنوعی کار می‌کنند.',
};

export async function reportLLMFailure(status, body, where = '') {
  const kind = classifyLLMFailure(status, body);
  if (!kind) return;
  console.error(`[llm] ${kind} (HTTP ${status}) ${where}`);
  if (Date.now() - (last.get(kind) || 0) < COOLDOWN) return;
  last.set(kind, Date.now());
  await notifyAdmin(`${TEXT[kind]}\n<code>HTTP ${status}${where ? ' · ' + where : ''}</code>`);
}
