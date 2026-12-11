import QuestSearch, { freshExpiry } from '@/models/QuestSearch';
import { runQuest, PREF_DEFAULT } from '@/lib/quest';
import { requireQuestUser, slim } from '@/lib/questStore';
export const dynamic = 'force-dynamic';

// Login required. Payment gate goes here later: check agentAccess(userId) (lib/agent.js) and answer 402.
// Per-user throttle: the endpoint can trigger a paid LLM call.
const hits = new Map();
export const POST = async (request) => {
  const g = await requireQuestUser();
  if (g instanceof Response) return g;
  const now = Date.now(), recent = (hits.get(g.userId) || []).filter((t) => now - t < 3600e3);
  if (recent.length >= 20) return Response.json({ message: 'تعداد جستجوها زیاد بود؛ کمی بعد دوباره امتحان کنید.' }, { status: 429 });
  hits.set(g.userId, [...recent, now]);
  let body; try { body = await request.json(); } catch { return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 }); }
  try {
    const { answers, ...req } = body;
    const res = await runQuest({ ...req, prefs: PREF_DEFAULT });
    const doc = await QuestSearch.create({ userId: g.userId, answers, request: req, prefs: PREF_DEFAULT, items: res.items.map(slim), expireAt: freshExpiry() });
    const { reserve, ...out } = res;
    return Response.json({ id: String(doc._id), ...out });
  } catch (e) { console.error('[quest]', e); return Response.json({ message: 'جستجو انجام نشد' }, { status: 500 }); }
};
