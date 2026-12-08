import { Schema, model, models } from 'mongoose';

// One browser/device that agreed to receive Web Push. A user can have several
// (phone + laptop). The endpoint is the unique identity; the dispatch script
// deletes a row when the push service answers 404/410 (subscription gone).
const PushSubscriptionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    endpoint: { type: String, required: true, unique: true },
    keys: { p256dh: { type: String, required: true }, auth: { type: String, required: true } },
    userAgent: String,
  },
  { timestamps: true }
);

export default models.PushSubscription || model('PushSubscription', PushSubscriptionSchema);
