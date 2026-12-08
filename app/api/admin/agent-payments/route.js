import connectDB from '@/config/database';
import AgentPayment from '@/models/AgentPayment';
import User from '@/models/User';
import { getSessionUser } from '@/utils/getSessionUser';
import { AGENT_DAYS } from '@/lib/agent';

export const dynamic = 'force-dynamic';

async function requireAdmin() {
  const s = await getSessionUser();
  const adminPhone = process.env.ADMIN_PHONE;
  return adminPhone && s?.user?.phone === adminPhone ? s : null;
}

export const GET = async () => {
  if (!(await requireAdmin())) return Response.json({ message: 'دسترسی غیرمجاز' }, { status: 403 });
  await connectDB();
  const rows = await AgentPayment.find({}).sort({ status: -1, createdAt: -1 }).limit(200).lean();
  const users = await User.find({ _id: { $in: rows.map((r) => r.userId) } }).select('phone firstName lastName agentPaidUntil').lean();
  const byId = Object.fromEntries(users.map((u) => [String(u._id), u]));
  return Response.json(
    rows.map((r) => ({
      _id: r._id,
      status: r.status,
      createdAt: r.createdAt,
      amountToman: r.amountToman,
      phone: byId[String(r.userId)]?.phone,
      name: [byId[String(r.userId)]?.firstName, byId[String(r.userId)]?.lastName].filter(Boolean).join(' '),
      paidUntil: byId[String(r.userId)]?.agentPaidUntil,
    }))
  );
};

// PATCH { id, status } -- approve adds AGENT_DAYS on top of any time still left.
export const PATCH = async (request) => {
  if (!(await requireAdmin())) return Response.json({ message: 'دسترسی غیرمجاز' }, { status: 403 });
  const { id, status } = await request.json();
  if (!id || !['approved', 'rejected'].includes(status)) return Response.json({ message: 'ورودی نامعتبر' }, { status: 400 });
  await connectDB();
  const pay = await AgentPayment.findById(id);
  if (!pay || pay.status !== 'pending') return Response.json({ message: 'درخواست معتبر نیست' }, { status: 404 });
  pay.status = status;
  await pay.save();
  if (status === 'approved') {
    const user = await User.findById(pay.userId).select('agentPaidUntil');
    const base = user?.agentPaidUntil && user.agentPaidUntil > new Date() ? user.agentPaidUntil : new Date();
    await User.updateOne({ _id: pay.userId }, { $set: { agentPaidUntil: new Date(base.getTime() + AGENT_DAYS * 86400000) } });
  }
  return Response.json({ ok: true });
};
