import QuestSearch from '@/models/QuestSearch';
import { requireQuestUser } from '@/lib/questStore';
export const dynamic = 'force-dynamic';

// The user's latest guided search that is still inside its 90 days, minus rejected homes.
export const GET = async () => {
  const g = await requireQuestUser();
  if (g instanceof Response) return g;
  const doc = await QuestSearch.findOne({ userId: g.userId, expireAt: { $gt: new Date() } }).sort({ updatedAt: -1 }).lean();
  if (!doc) return Response.json({ search: null });
  const rejected = new Set(doc.feedback.filter((f) => f.action === 'reject').map((f) => f.token));
  const saved = doc.feedback.filter((f) => f.action === 'save').map((f) => f.token);
  return Response.json({ search: { id: String(doc._id), answers: doc.answers, items: doc.items.filter((x) => !rejected.has(x.token)), saved, expireAt: doc.expireAt, updatedAt: doc.updatedAt } });
};
