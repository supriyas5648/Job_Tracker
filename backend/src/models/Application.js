import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Interview',
  'Rejected',
  'Offer',
];

/**
 * A single detected job application. One document per Gmail message so that
 * the same email is never imported twice (enforced by the compound unique
 * index on userId + gmailMessageId).
 */
const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, default: 'Unknown' },
    role: { type: String, trim: true, default: 'Unknown' },
    platform: { type: String, trim: true, default: 'Other' },

    // When the application email was received.
    appliedDate: { type: Date, required: true },

    // Gmail message id — the dedup key.
    gmailMessageId: { type: String, required: true },

    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
    },

    emailSubject: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// Prevent duplicate imports of the same email for the same user.
applicationSchema.index({ userId: 1, gmailMessageId: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
