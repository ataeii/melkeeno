import { Schema, model, models } from 'mongoose';

// One online payment attempt through the gateway (lib/zarinpal.js). The
// callback flips pending -> paid exactly once and then fulfils it: kind
// 'agent' extends User.agentPaidUntil, kind 'listing' publishes the listing.
const PaymentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['agent', 'listing'], required: true },
    listingId: { type: Schema.Types.ObjectId, ref: 'UserListing' },
    amountToman: { type: Number, required: true },
    authority: { type: String, required: true, unique: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending', index: true },
    refId: String, // gateway reference number, shown to the user as the tracking code
    cardPan: String,
    fulfilled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default models.Payment || model('Payment', PaymentSchema);
