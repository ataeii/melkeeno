import QuestSearch, { freshExpiry } from '@/models/QuestSearch';
import { contactFor } from '@/lib/agent';
import { learn } from '@/lib/quest';
import { requireQuestUser } from '@/lib/questStore';
export const dynamic = 'force-dynamic';

// Owner / agent contact for one shown home. Asking for it counts as a save (a strong "I like this" signal).
export const POST = async (request) => {
  const g = await requireQuestUser();
  if (g instanceof Response) return g;
  let b; try { b = await request.json(); } catch { return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 }); }
  const doc = await QuestSearch.findOne({ _id: b.id, userId: g.userId }).catch(() => null);
  const item = doc?.items.find((x) => x.token === b.token);
  if (!item) return Response.json({ message: 'ملک پیدا نشد' }, { status: 404 });
  const contact = await contactFor(b.token).catch(() => null);
  if (!doc.feedback.some((f) => f.token === b.token && f.action === 'save')) {
    doc.feedback.push({ token: b.token, action: 'save', reason: 'contact' });
    doc.prefs = learn(doc.prefs, item, 'save'); doc.markModified('prefs');
  }
  doc.expireAt = freshExpiry();
  await doc.save();
  return Response.json({ ok: true, contact: contact || { phone: null, advertiserName: null, sourceUrl: item.url || null, source: item.source || null } });
};
