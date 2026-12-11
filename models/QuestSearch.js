import { Schema, model, models } from 'mongoose';

// One guided search per user: the answers, the homes shown, and every save / reject with its
// optional reason. Auto-deleted 90 days after the last activity (Mongo TTL on expireAt).
export const QUEST_TTL_DAYS = 90;

const QuestSearchSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    answers: { type: Schema.Types.Mixed },
    request: { type: Schema.Types.Mixed }, // exact search payload, to re-rank after feedback
    prefs: { type: Schema.Types.Mixed },
    items: [{ type: Schema.Types.Mixed }], // snapshots of the homes shown (so saved ones outlive the ad)
    feedback: [
      {
        token: String,
        action: { type: String, enum: ['save', 'reject'] },
        reason: String,
        text: String,
        at: { type: Date, default: Date.now },
      },
    ],
    expireAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

export const freshExpiry = () => new Date(Date.now() + QUEST_TTL_DAYS * 86400000);
export default models.QuestSearch || model('QuestSearch', QuestSearchSchema);
