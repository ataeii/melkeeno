import QuestSearch, { freshExpiry } from '@/models/QuestSearch';
import { runQuest, learn, parseNote } from '@/lib/quest';
import { knownDistricts } from '@/lib/agent';
import { requireQuestUser, slim, keywords } from '@/lib/questStore';
export const dynamic = 'force-dynamic';

const REJECT = ['expensive', 'small', 'area', 'parking', 'elevator', 'old', 'photos', 'other'];
const SAVE = ['price', 'location', 'size', 'features', 'look'];

// Save / reject one home, optionally with a reason and free text. Rejecting returns a replacement.
export const POST = async (request) => {
  const g = await requireQuestUser();
  if (g instanceof Response) return g;
  let b; try { b = await request.json(); } catch { return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 }); }
  const { id, token, action } = b;
  const reason = [...REJECT, ...SAVE].includes(b.reason) ? b.reason : undefined;
  const text = String(b.text || '').trim().slice(0, 300);
  if (!['save', 'reject', 'unsave'].includes(action) || !token) return Response.json({ message: 'درخواست نامعتبر' }, { status: 400 });
  const doc = await QuestSearch.findOne({ _id: id, userId: g.userId }).catch(() => null);
  if (!doc) return Response.json({ message: 'جستجو پیدا نشد؛ دوباره جستجو کنید' }, { status: 404 });
  const item = doc.items.find((x) => x.token === token);
  if (!item) return Response.json({ message: 'ملک پیدا نشد' }, { status: 404 });

  doc.feedback = doc.feedback.filter((f) => f.token !== token);
  let prefs = { ...doc.prefs };
  if (action !== 'unsave') {
    doc.feedback.push({ token, action, reason, text });
    prefs = learn(prefs, item, action, reason);
    if (text) { // optional free text: keywords boost similar homes; a district it names is liked / avoided
      const ex = await parseNote(text, await knownDistricts()).catch(() => ({ q: '', district: '' }));
      prefs.words = [...new Set([...(prefs.words || []), ...keywords(`${text} ${ex.q}`)])].slice(0, 12);
      if (ex.district) { const k = action === 'save' ? 'likeDistricts' : 'excludeDistricts'; prefs[k] = [...new Set([...(prefs[k] || []), ex.district])]; }
    }
  }
  doc.prefs = prefs; doc.markModified('prefs'); doc.expireAt = freshExpiry();

  let replacement = null;
  if (action === 'reject') {
    const exclude = [...new Set([...doc.items.map((x) => x.token)])];
    const r = await runQuest({ ...doc.request, prefs, excludeTokens: exclude }, { summary: false, limit: 1 });
    replacement = r.items[0] || null;
    if (replacement) doc.items.push(slim(replacement));
  }
  await doc.save();
  return Response.json({ ok: true, replacement });
};
