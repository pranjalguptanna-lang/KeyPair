import mongoose from 'mongoose';
import {
  CONNECTION_STATUSES,
  CONNECTION_TARGET_TYPES,
  TARGET_TYPE_TO_MODEL,
} from './constants.js';

const connectionSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: CONNECTION_TARGET_TYPES,
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'targetModel',
    },
    targetModel: {
      type: String,
      enum: Object.values(TARGET_TYPE_TO_MODEL),
      required: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: CONNECTION_STATUSES,
      default: 'PENDING',
    },
    compatibilityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    compatibilityBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    adminReply: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    adminRepliedAt: {
      type: Date,
      default: null,
    },
    adminRepliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
    toObject: {
      virtuals: true,
    },
  }
);

connectionSchema.pre('validate', function syncTargetAndPreventSelfConnect(next) {
  if (this.targetType && TARGET_TYPE_TO_MODEL[this.targetType]) {
    this.targetModel = TARGET_TYPE_TO_MODEL[this.targetType];
  }

  if (this.requester && this.recipient && String(this.requester) === String(this.recipient)) {
    this.invalidate('recipient', 'You cannot send a connection request to yourself');
  }

  next();
});

// Prevent duplicate requests from the same requester for the same Listing or FlatmateRequest
connectionSchema.index(
  { requester: 1, targetType: 1, targetId: 1 },
  { unique: true, name: 'unique_requester_target_connection' }
);

// Inbox & Sent query indexes
connectionSchema.index({ recipient: 1, status: 1, createdAt: -1 });
connectionSchema.index({ requester: 1, status: 1, createdAt: -1 });

export const Connection =
  mongoose.models.Connection || mongoose.model('Connection', connectionSchema);
export default Connection;
