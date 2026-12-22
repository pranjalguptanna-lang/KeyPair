import { z } from 'zod';
import {
  FURNISHING_TYPES,
  GENDER_PREFERENCES,
  LISTING_STATUSES,
  OWNER_TYPES,
  PROPERTY_TYPES,
  UTILITY_MODES,
} from '../models/constants.js';
import { geoPointSchema, lifestyleSchema, paginationQuerySchema } from './common.js';

const utilityItemSchema = z.object({
  mode: z.enum(UTILITY_MODES).default('EXTRA'),
  estimatedMonthly: z.coerce.number().finite().min(0).default(0),
});

const pricingBaseSchema = z.object({
  monthlyRent: z.coerce.number().finite().min(0, 'monthlyRent cannot be negative'),
  securityDeposit: z.coerce.number().finite().min(0).default(0),
  maintenance: z.coerce.number().finite().min(0).default(0),
  utilities: z
    .object({
      electricity: utilityItemSchema.optional(),
      water: utilityItemSchema.optional(),
      wifi: utilityItemSchema.optional(),
      gas: utilityItemSchema.optional(),
      food: utilityItemSchema.optional(),
    })
    .optional(),
});

const addressSchema = z.object({
  line1: z.string().trim().max(200).optional(),
  area: z.string().trim().min(2, 'Area is required').max(100),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(16).optional(),
  landmark: z.string().trim().max(120).optional(),
});

const listingObjectSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(2000),
  propertyType: z.enum(PROPERTY_TYPES),
  ownerType: z.enum(OWNER_TYPES),
  brokerageAmount: z.coerce.number().finite().min(0).default(0),
  genderPreference: z.enum(GENDER_PREFERENCES).default('ANY'),
  furnishing: z.enum(FURNISHING_TYPES).default('SEMI_FURNISHED'),
  availableRooms: z.coerce.number().int().min(0).default(1),
  totalRooms: z.coerce.number().int().min(1).default(1),
  availableFrom: z.coerce.date(),
  pricing: pricingBaseSchema,
  address: addressSchema,
  location: geoPointSchema,
  amenities: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(25).default([]),
  houseRules: z.array(z.string().trim().min(1).max(120)).max(15).default([]),
  images: z.array(z.string().trim().url('Each image must be a valid URL')).max(10).default([]),
  lifestyle: lifestyleSchema.optional(),
});

export const createListingSchema = listingObjectSchema
  .refine((data) => data.availableRooms <= data.totalRooms, {
    message: 'availableRooms cannot exceed totalRooms',
    path: ['availableRooms'],
  })
  .transform((data) => ({
    ...data,
    brokerageAmount: data.ownerType === 'DIRECT' ? 0 : data.brokerageAmount,
  }));

export const updateListingSchema = listingObjectSchema
  .partial()
  .extend({
    status: z.enum(['ACTIVE', 'PAUSED', 'FILLED']).optional(),
    pricing: pricingBaseSchema.partial().optional(),
    address: addressSchema.partial().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })
  .refine(
    (data) =>
      data.availableRooms === undefined ||
      data.totalRooms === undefined ||
      data.availableRooms <= data.totalRooms,
    {
      message: 'availableRooms cannot exceed totalRooms',
      path: ['availableRooms'],
    }
  );

export const listingQuerySchema = paginationQuerySchema
  .extend({
    q: z.string().trim().max(120).optional(),
    city: z.string().trim().max(80).optional(),
    area: z.string().trim().max(100).optional(),
    propertyType: z.enum(PROPERTY_TYPES).optional(),
    ownerType: z.enum(OWNER_TYPES).optional(),
    genderPreference: z.enum(GENDER_PREFERENCES).optional(),
    furnishing: z.enum(FURNISHING_TYPES).optional(),
    status: z.enum(LISTING_STATUSES).optional(),
    minRent: z.coerce.number().finite().min(0).optional(),
    maxRent: z.coerce.number().finite().min(0).optional(),
    tags: z.string().trim().max(300).optional(),
    lat: z.coerce.number().finite().min(-90).max(90).optional(),
    lng: z.coerce.number().finite().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().finite().min(0.1).max(100).default(10),
    sort: z.enum(['newest', 'rent_asc', 'rent_desc', 'distance']).optional(),
  })
  .refine((q) => (q.lat === undefined) === (q.lng === undefined), {
    message: 'Both lat and lng must be provided together for geo search',
    path: ['lat'],
  })
  .refine(
    (q) => q.minRent === undefined || q.maxRent === undefined || q.maxRent >= q.minRent,
    {
      message: 'maxRent must be greater than or equal to minRent',
      path: ['maxRent'],
    }
  );
