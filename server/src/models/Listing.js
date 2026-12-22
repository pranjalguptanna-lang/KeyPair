import mongoose from 'mongoose';
import {
  FURNISHING_TYPES,
  GENDER_PREFERENCES,
  LISTING_STATUSES,
  OWNER_TYPES,
  PROPERTY_TYPES,
  UTILITY_MODES,
} from './constants.js';
import { geoPointSubSchema, lifestyleSubSchema } from './shared.js';

const utilityItemSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: UTILITY_MODES,
      default: 'EXTRA',
    },
    estimatedMonthly: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    owner: {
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
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },
    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
      required: true,
    },
    ownerType: {
      type: String,
      enum: OWNER_TYPES,
      required: true,
    },
    brokerageAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    genderPreference: {
      type: String,
      enum: GENDER_PREFERENCES,
      default: 'ANY',
    },
    furnishing: {
      type: String,
      enum: FURNISHING_TYPES,
      default: 'SEMI_FURNISHED',
    },
    availableRooms: {
      type: Number,
      min: 0,
      default: 1,
    },
    totalRooms: {
      type: Number,
      min: 1,
      default: 1,
    },
    availableFrom: {
      type: Date,
      required: true,
    },
    pricing: {
      monthlyRent: {
        type: Number,
        required: true,
        min: 0,
      },
      securityDeposit: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
      },
      maintenance: {
        type: Number,
        min: 0,
        default: 0,
      },
      utilities: {
        electricity: { type: utilityItemSchema, default: () => ({}) },
        water: { type: utilityItemSchema, default: () => ({ mode: 'INCLUDED', estimatedMonthly: 0 }) },
        wifi: { type: utilityItemSchema, default: () => ({}) },
        gas: { type: utilityItemSchema, default: () => ({}) },
        food: { type: utilityItemSchema, default: () => ({ mode: 'EXTRA', estimatedMonthly: 0 }) },
      },
      totalEstimatedMonthly: {
        type: Number,
        min: 0,
        default: 0,
      },
    },
    address: {
      line1: { type: String, trim: true, maxlength: 200, default: '' },
      area: { type: String, required: true, trim: true, maxlength: 100 },
      city: { type: String, required: true, trim: true, maxlength: 80 },
      state: { type: String, trim: true, maxlength: 80, default: '' },
      pincode: { type: String, trim: true, maxlength: 16, default: '' },
      landmark: { type: String, trim: true, maxlength: 120, default: '' },
    },
    location: {
      type: geoPointSubSchema,
      required: true,
    },
    amenities: {
      type: [String],
      default: [],
      set: (values) =>
        Array.isArray(values)
          ? [...new Set(values.map((v) => String(v).trim().toLowerCase()).filter(Boolean))].slice(
              0,
              25
            )
          : [],
    },
    houseRules: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    lifestyle: {
      type: lifestyleSubSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'ACTIVE',
    },
    reportCount: {
      type: Number,
      min: 0,
      default: 0,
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

listingSchema.pre('validate', function computePricingAndRooms(next) {
  if (this.ownerType === 'DIRECT') {
    this.brokerageAmount = 0;
  }

  if (this.availableRooms > this.totalRooms) {
    this.invalidate('availableRooms', 'availableRooms cannot exceed totalRooms');
  }

  if (this.pricing) {
    const utilities = this.pricing.utilities || {};
    let utilityEstimate = 0;
    for (const key of ['electricity', 'water', 'wifi', 'gas', 'food']) {
      const item = utilities[key];
      if (item && item.mode !== 'INCLUDED') {
        utilityEstimate += Number(item.estimatedMonthly) || 0;
      }
    }
    this.pricing.totalEstimatedMonthly =
      (Number(this.pricing.monthlyRent) || 0) +
      (Number(this.pricing.maintenance) || 0) +
      utilityEstimate;
  }

  next();
});

// Geo index required for $near / radius queries
listingSchema.index({ location: '2dsphere' });

// Filter and sort indexes
listingSchema.index({ status: 1, 'address.city': 1, 'pricing.monthlyRent': 1 });
listingSchema.index({ owner: 1, status: 1, createdAt: -1 });
listingSchema.index({ ownerType: 1, propertyType: 1, genderPreference: 1 });
listingSchema.index({ 'lifestyle.tags': 1 });
listingSchema.index({
  title: 'text',
  description: 'text',
  'address.area': 'text',
  'address.city': 'text',
});

export const Listing = mongoose.models.Listing || mongoose.model('Listing', listingSchema);
export default Listing;
