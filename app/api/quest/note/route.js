import { parseNote, } from '@/lib/quest';
import { knownDistricts } from '@/lib/agent';
export const dynamic = 'force-dynamic';
import { getSessionUser } from '@/utils/getSessionUser';
export const POST = async (request) => {
  if (!(await getSessionUser())?.userId) return Response.json({ q: '', district: '' }, { status: 401 });
  let body; try { body = await request.json(); } catch { return Response.json({ q: '', district: '' }); }
  const text = String(body.text || '').trim();
  if (!text) return Response.json({ q: '', district: '' });
  return Response.json(await parseNote(text, await knownDistricts()));
};
