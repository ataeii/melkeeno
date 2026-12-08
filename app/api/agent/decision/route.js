import connectDB from '@/config/database';
import AgentSession from '@/models/AgentSession';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';
import { contactFor } from '@/lib/agent';

export const dynamic = 'force-dynamic';

// POST { sessionId, token, action: 'contact'|'later'|'reject', reason? }
export const POST = async (request) => {
  const s = await getSessionUser();
  if (!s) return Response.json({ message: 'ابتدا وارد شوید' }, { status: 401 });
  let b;
  try {
    b = await request.json();
  } catch {
    return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  }
  if (!['contact', 'later', 'reject'].includes(b.action)) return Response.json({ message: 'نامعتبر' }, { status: 400 });

  await connectDB();
  const session = await AgentSession.findOne({ _id: b.sessionId, userId: s.userId }).catch(() => null);
  if (!session || !session.shortlist.some((i) => i.token === b.token)) {
    return Response.json({ message: 'آگهی در فهرست شما نیست' }, { status: 404 });
  }

  const reason = String(b.reason || '').trim().slice(0, 300) || undefined;
  const existing = session.decisions.find((d) => d.token === b.token);
  if (existing) {
    // A reason arrives as a follow-up to an earlier "reject".
    existing.action = b.action;
    if (reason) existing.reason = reason;
  } else {
    session.decisions.push({ token: b.token, action: b.action, reason });
  }
  await session.save();

  if (b.action === 'later') {
    await User.updateOne({ _id: s.userId }, { $addToSet: { bookmarkedListings: b.token } });
    return Response.json({ ok: true });
  }
  if (b.action === 'contact') {
    const contact = await contactFor(b.token);
    return Response.json({ ok: true, contact });
  }
  return Response.json({ ok: true });
};
