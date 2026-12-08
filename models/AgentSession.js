import { Schema, model, models } from 'mongoose';

// One "inquiry" with the AI house-finding agent: the chat, the filters the
// agent derived from it, the shortlist it produced and what the user did with
// each unit. Counting these per user is what the 3-free-inquiries quota uses.
const AgentSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    messages: [{ role: String, content: String, at: { type: Date, default: Date.now }, _id: false }],
    filters: Schema.Types.Mixed,
    // Minimal snapshot of each shortlisted unit, so the deck can be restored
    // after a reload without re-querying (listings can change under us).
    shortlist: [Schema.Types.Mixed],
    decisions: [
      {
        token: String,
        action: { type: String, enum: ['contact', 'later', 'reject'] },
        reason: String,
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

export default models.AgentSession || model('AgentSession', AgentSessionSchema);
