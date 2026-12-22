import mongoose from 'mongoose';
import { GENDER_PREFERENCES, PROPERTY_TYPES, REQUEST_STATUSES } from './constants.js';
import { geoPointSubSchema, lifestyleSubSchema } from './shared.js';

const flatmateRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 1200,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    targetAreas: {
      type: [String],
      required: true,
      validate: {
        validator(areas) {
          return Array.isArray(areas) && areas.length >= 1 && areas.length <= 8;
        },
        message: 'targetAreas must contain between 1 and 8 areas',
      },
      set: (values) =>
        Array.isArray(values)
          ? [...new Set(values.map((v) => String(v).trim()).filter(Boolean))].slice(0, 8)
          : [],
    },
    // Optional geo anchor for $near / radius search alongside targetAreas text filtering
    location: {
      type: geoPointSubSchema,
      default: undefined,
    },
    budget: {
      min: {
        type: Number,
        required: true,
        min: 0,
      },
      max: {
        type: Number,
        required: true,
        min: 0,
      },
    },
    moveInDate: {
      type: Date,
      required: true,
    },
    preferredPropertyTypes: {
      type: [String],
      enum: PROPERTY_TYPES,
      default: [],
    },
    preferredGender: {
      type: String,
      enum: GENDER_PREFERENCES,
      default: 'ANY',
    },
    lifestyle: {
      type: lifestyleSubSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'ACTIVE',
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

flatmateRequestSchema.pre('validate', function validateBudgetRange(next) {
  if (this.budget && this.budget.max < this.budget.min) {
    this.invalidate('budget.max', 'budget.max must be greater than or equal to budget.min');
  }
  next();
});

flatmateRequestSchema.index({ location: '2dsphere' }, { sparse: true });
flatmateRequestSchema.index({ status: 1, city: 1, 'budget.min': 1, 'budget.max': 1 });
flatmateRequestSchema.index({ user: 1, status: 1, createdAt: -1 });
flatmateRequestSchema.index({ targetAreas: 1, moveInDate: 1 });
flatmateRequestSchema.index({ 'lifestyle.tags': 1 });

export const FlatmateRequest =
  mongoose.models.FlatmateRequest || mongoose.model('FlatmateRequest', flatmateRequestSchema);
export default FlatmateRequest;
