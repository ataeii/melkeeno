import connectDB from '@/config/database';
import AgentSession from '@/models/AgentSession';
import { getSessionUser } from '@/utils/getSessionUser';
import { snapshot } from '@/lib/agent';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const dynamic = 'force-dynamic';

// The user's most recent inquiry, so a reload resumes where they left off.
export const GET = async () => {
  const s = await getSessionUser();
  if (!s) return Response.json({ session: null });
  await connectDB();
  const doc = await AgentSession.findOne({ userId: s.userId }).sort({ updatedAt: -1 }).lean();
  if (!doc) return Response.json({ session: null });
  // Shortlists saved before the cards carried coordinates/details: refill from the listing.
  const decided = new Set((doc.decisions || []).map((d) => d.token));
  const shortlist = await Promise.all(
    (doc.shortlist || []).map(async (u) => {
      if (decided.has(u.token) || (u.lat && u.lng && u.description !== undefined)) return u;
      try {
        const r = await fetch(`${API}/api/listings/${encodeURIComponent(u.token)}`, { cache: 'no-store' });
        if (!r.ok) return u;
        const fresh = snapshot(await r.json());
        return { ...u, ...Object.fromEntries(Object.entries(fresh).filter(([, v]) => v != null && v !== '')) };
      } catch {
        return u;
      }
    })
  );
  return Response.json({ session: { id: doc._id, shortlist, decisions: doc.decisions || [] } });
};
