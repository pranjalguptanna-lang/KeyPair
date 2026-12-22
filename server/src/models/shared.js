import mongoose from 'mongoose';
import {
  CLEANLINESS_LEVELS,
  DIET_TYPES,
  GUEST_PREFERENCES,
  HABIT_LEVELS,
  PET_PREFERENCES,
  SLEEP_SCHEDULES,
  WORK_MODES,
} from './constants.js';

/**
 * Shared sub-schema for structured lifestyle attributes and freeform/curated tags.
 * Used on User, Listing, and FlatmateRequest for weighted 0-100% compatibility scoring.
 */
export const lifestyleSubSchema = new mongoose.Schema(
  {
    sleepSchedule: {
      type: String,
      enum: SLEEP_SCHEDULES,
      default: 'FLEXIBLE',
    },
    smoking: {
      type: String,
      enum: HABIT_LEVELS,
      default: 'NO',
    },
    drinking: {
      type: String,
      enum: HABIT_LEVELS,
      default: 'NO',
    },
    diet: {
      type: String,
      enum: DIET_TYPES,
      default: 'NO_PREFERENCE',
    },
    cleanliness: {
      type: String,
      enum: CLEANLINESS_LEVELS,
      default: 'MODERATE',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'HYBRID',
    },
    guests: {
      type: String,
      enum: GUEST_PREFERENCES,
      default: 'OCCASIONAL',
    },
    pets: {
      type: String,
      enum: PET_PREFERENCES,
      default: 'PET_FRIENDLY',
    },
    tags: {
      type: [String],
      default: [],
      set: (values) =>
        Array.isArray(values)
          ? [...new Set(values.map((v) => String(v).trim().toLowerCase()).filter(Boolean))].slice(
              0,
              12
            )
          : [],
    },
  },
  { _id: false }
);

/**
 * Shared GeoJSON Point sub-schema: coordinates MUST be [longitude, latitude].
 */
export const geoPointSubSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator(coords) {
          if (!Array.isArray(coords) || coords.length !== 2) return false;
          const [lng, lat] = coords;
          return (
            Number.isFinite(lng) &&
            Number.isFinite(lat) &&
            lng >= -180 &&
            lng <= 180 &&
            lat >= -90 &&
            lat <= 90
          );
        },
        message: 'location.coordinates must be [longitude, latitude] within valid WGS84 bounds',
      },
    },
  },
  { _id: false }
);
