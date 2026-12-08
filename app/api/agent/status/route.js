import connectDB from '@/config/database';
import { getSessionUser } from '@/utils/getSessionUser';
import { agentAccess, AGENT_TRIAL_DAYS, AGENT_PRICE_TOMAN, AGENT_CARD } from '@/lib/agent';

export const dynamic = 'force-dynamic';

export const GET = async () => {
  const s = await getSessionUser();
  if (!s) return Response.json({ loggedIn: false, trialDays: AGENT_TRIAL_DAYS });
  await connectDB();
  const access = await agentAccess(s.userId);
  return Response.json({
    loggedIn: true,
    ...access,
    price: AGENT_PRICE_TOMAN,
    card: AGENT_CARD,
  });
};
