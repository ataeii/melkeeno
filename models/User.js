import { Schema, model, models } from 'mongoose';

const UserSchema = new Schema(
  {
    phone: {
      type: String,
      unique: [true, 'Phone already exists'],
      required: [true, 'Phone number is required'],
      match: [/^09\d{9}$/, 'Invalid Iranian mobile number'],
    },
    username: {
      type: String,
    },
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    image: {
      type: String,
    },
    bookmarks: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Property',
      },
    ],
    // Scraped Divar listings (token) and scraped schools (id) — these live
    // in the separate SQLite-backed scraper API, not MongoDB, so they're
    // stored as plain identifiers rather than a Property ref.
    bookmarkedListings: [{ type: String }],
    bookmarkedSchools: [{ type: Number }],
    // Telegram alerts: chat id once the user has opened the bot via their
    // personal deep link; the token is the one-time secret in that link.
    // AI agent subscription (100,000 toman / 30 days); free users get AGENT_FREE_INQUIRIES.
    agentPaidUntil: { type: Date },
    // "About you" answers collected once, right after sign-up (see /api/onboarding).
    onboarding: {
      ageRange: String,
      city: String,
      household: String,
      purpose: String,
      timeline: String,
      housing: String,
      completedAt: Date,
    },
    telegramChatId: { type: String },
    telegramLinkToken: { type: String, index: true, sparse: true },
    telegramLinkExpires: { type: Date },
  },
  {
    timestamps: true,
  }
);

const User = models.User || model('User', UserSchema);

export default User;
