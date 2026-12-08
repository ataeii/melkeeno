import connectDB from '@/config/database';
import AgentPayment from '@/models/AgentPayment';
import { getSessionUser } from '@/utils/getSessionUser';

export const dynamic = 'force-dynamic';

export const GET = async (request) => {
  const s = await getSessionUser();
  const adminPhone = process.env.ADMIN_PHONE;
  if (!adminPhone || s?.user?.phone !== adminPhone) return new Response('forbidden', { status: 403 });
  await connectDB();
  const p = await AgentPayment.findById(new URL(request.url).searchParams.get('id')).select('+receiptData').lean().catch(() => null);
  const m = p?.receiptData?.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return new Response('no receipt', { status: 404 });
  return new Response(Buffer.from(m[2], 'base64'), { headers: { 'Content-Type': m[1], 'Cache-Control': 'private, no-store' } });
};
