import connectDB from '@/config/database';
import AgentSession from '@/models/AgentSession';
import { getSessionUser } from '@/utils/getSessionUser';
import { agentAccess, agentTurn, buildShortlist, cheapestIgnoringBudget, MAX_USER_MESSAGES, AGENT_CARD, AGENT_PRICE_TOMAN } from '@/lib/agent';

export const dynamic = 'force-dynamic';

const NO_RESULTS =
  'برای این مشخصات آگهی‌ای پیدا نکردم. می‌توانید بودجه یا محله را کمی گسترده‌تر کنید؟';

export const POST = async (request) => {
  const s = await getSessionUser();
  if (!s) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  if (!process.env.GAPGPT_API_KEY) return Response.json({ message: 'دستیار در دسترس نیست' }, { status: 503 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  }
  const message = String(body.message || '').trim().slice(0, 500);
  if (!message) return Response.json({ message: 'پیام خالی است' }, { status: 400 });

  await connectDB();
  let session = null;
  if (body.sessionId) {
    session = await AgentSession.findOne({ _id: body.sessionId, userId: s.userId }).catch(() => null);
    if (!session) return Response.json({ message: 'گفتگو یافت نشد' }, { status: 404 });
    if (session.messages.filter((m) => m.role === 'user').length >= MAX_USER_MESSAGES) {
      return Response.json({ message: 'این گفتگو به سقف پیام‌ها رسیده؛ یک جستجوی جدید شروع کنید.' }, { status: 429 });
    }
  } else {
    const access = await agentAccess(s.userId);
    if (!access.allowed) {
      console.log('[agent] paywall', String(s.userId), `used=${access.used}`);
      return Response.json({ paywall: true, ...access, card: AGENT_CARD, price: AGENT_PRICE_TOMAN }, { status: 402 });
    }
  }

  const history = [...(session?.messages || []).map((m) => ({ role: m.role, content: m.content })), { role: 'user', content: message }];

  let turn;
  try {
    turn = await agentTurn(history);
  } catch (e) {
    console.log('[agent]', e.message);
    // Nothing is saved, so a failed call never uses up one of the free inquiries.
    return Response.json({ message: 'دستیار موقتاً پاسخ نمی‌دهد؛ دوباره تلاش کنید.' }, { status: 502 });
  }

  // The only question we ever ask: rent, sale or short-term rental -- as a
  // multiple choice. A follow-up in an existing inquiry inherits its type.
  const chosen = ['buy', 'rent', 'short_term'].includes(body.listingType) ? body.listingType : null;
  const type = chosen || turn.listingType || session?.filters?.listing_type || null;
  if (turn.ready && !type) {
    return Response.json({
      choice: {
        question: 'دنبال چه نوع ملکی هستید؟',
        options: [
          { value: 'buy', label: 'خرید' },
          { value: 'rent', label: 'اجاره' },
          { value: 'short_term', label: 'اجاره کوتاه‌مدت' },
        ],
      },
    });
  }
  if (type) turn.filters.listing_type = type;

  let shortlist = null;
  let reply = turn.reply;
  if (turn.ready) {
    const decided = new Set((session?.decisions || []).map((d) => d.token));
    const { items } = await buildShortlist(turn.filters).catch(() => ({ items: [] }));
    const fresh = items.filter((i) => !decided.has(i.token));
    if (fresh.length) shortlist = fresh;
    else {
      const cheapest = await cheapestIgnoringBudget(turn.filters);
      const unit = turn.filters.listing_type === 'buy' ? '' : ' ماهانه';
      const fmt = (n) => (n >= 1e9 ? `${+(n / 1e9).toFixed(1)} میلیارد` : `${Math.round(n / 1e6)} میلیون`).toString();
      reply = cheapest
        ? `با این بودجه آگهی‌ای پیدا نکردم. ارزان‌ترین گزینه با بقیه‌ی شرایط شما حدود ${fmt(cheapest)} تومان${unit} است. بودجه را بالاتر ببریم یا شرایط دیگری را عوض کنیم؟`
        : NO_RESULTS;
    }
  }

  // Off-topic first message: answer, but don't create (or charge) an inquiry.
  if (!session && !turn.ready) return Response.json({ sessionId: null, reply, shortlist: null });

  if (!session) session = new AgentSession({ userId: s.userId, messages: [] });
  session.messages.push({ role: 'user', content: message }, { role: 'assistant', content: reply });
  if (turn.ready) session.filters = turn.filters;
  if (shortlist) session.shortlist = shortlist;
  await session.save();

  return Response.json({ sessionId: session._id, reply, shortlist, filters: turn.ready ? turn.filters : null });
};
