import mongoose from 'mongoose';
import { ALL_ROLES, ROLES } from '../modules/auth/auth.constants.js';
import { GENDERS } from './constants.js';
import { lifestyleSubSchema } from './shared.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Excluded by default from queries and JSON serialization.
    passwordHash: {
      type: String,
      select: false,
    },
    // Excluded by default to enforce privacy; revealed only after ACCEPTED Connection.
    phone: {
      type: String,
      trim: true,
      select: false,
    },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.USER,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    verifiedBadge: {
      type: Boolean,
      default: false,
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    occupation: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    gender: {
      type: String,
      enum: GENDERS,
      default: 'PREFER_NOT_TO_SAY',
    },
    lifestyle: {
      type: lifestyleSubSchema,
      default: () => ({}),
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret.passwordHash;
        delete ret.phone;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

userSchema.index({ city: 1, isActive: 1 });
userSchema.index({ verifiedBadge: 1 });
userSchema.index({ 'lifestyle.tags': 1 });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
