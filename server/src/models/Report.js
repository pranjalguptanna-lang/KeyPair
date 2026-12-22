import mongoose from 'mongoose';

export const REPORT_REASONS = Object.freeze([
  'SCAM_OR_FRAUD',
  'FAKE_PHOTOS',
  'HIDDEN_BROKERAGE',
  'WRONG_PRICE',
  'ALREADY_FILLED',
  'INAPPROPRIATE',
  'OTHER',
]);

export const REPORT_STATUSES = Object.freeze([
  'OPEN',
  'REVIEWED',
  'DISMISSED',
  'ACTION_TAKEN',
]);

export const AUTO_FLAG_THRESHOLD = 3;

const reportSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      enum: REPORT_REASONS,
      required: true,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'OPEN',
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent the same user from spam-reporting the same listing.
reportSchema.index(
  { listing: 1, reporter: 1 },
  { unique: true, name: 'unique_listing_reporter' }
);
reportSchema.index({ status: 1, createdAt: -1 });

export const Report = mongoose.models.Report || mongoose.model('Report', reportSchema);
export default Report;
