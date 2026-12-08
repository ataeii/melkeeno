import connectDB from '@/config/database';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';
import { AGENT_DAYS } from '@/lib/agent';

export const dynamic = 'force-dynamic';

// POST { id } -- admin activates Khaneyar for AGENT_DAYS after a card payment,
// stacking on any time still left.
export const POST = async (request) => {
  const s = await getSessionUser();
  const adminPhone = process.env.ADMIN_PHONE;
  if (!adminPhone || s?.user?.phone !== adminPhone) return Response.json({ message: 'دسترسی غیرمجاز' }, { status: 403 });
  const { id } = await request.json().catch(() => ({}));
  await connectDB();
  const user = await User.findById(id).select('agentPaidUntil').catch(() => null);
  if (!user) return Response.json({ message: 'کاربر یافت نشد' }, { status: 404 });
  const base = user.agentPaidUntil && user.agentPaidUntil > new Date() ? user.agentPaidUntil : new Date();
  const until = new Date(base.getTime() + AGENT_DAYS * 86400000);
  await User.updateOne({ _id: user._id }, { $set: { agentPaidUntil: until } });
  return Response.json({ ok: true, paidUntil: until });
};
