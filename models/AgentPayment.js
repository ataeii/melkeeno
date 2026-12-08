import { Schema, model, models } from 'mongoose';

// Monthly subscription to the AI agent, paid by card transfer like listings:
// the user uploads the receipt, the admin approves, agentPaidUntil moves +30d.
const AgentPaymentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amountToman: { type: Number, default: 100000 },
    receiptData: { type: String, select: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  },
  { timestamps: true }
);

export default models.AgentPayment || model('AgentPayment', AgentPaymentSchema);
