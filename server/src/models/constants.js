export const SLEEP_SCHEDULES = Object.freeze(['EARLY_BIRD', 'FLEXIBLE', 'NIGHT_OWL']);
export const HABIT_LEVELS = Object.freeze(['NO', 'OCCASIONAL', 'YES']);
export const DIET_TYPES = Object.freeze([
  'VEG',
  'EGGETARIAN',
  'NON_VEG',
  'VEGAN',
  'NO_PREFERENCE',
]);
export const CLEANLINESS_LEVELS = Object.freeze(['RELAXED', 'MODERATE', 'HIGH']);
export const WORK_MODES = Object.freeze(['WFH', 'HYBRID', 'OFFICE', 'STUDENT']);
export const GUEST_PREFERENCES = Object.freeze(['NO_GUESTS', 'OCCASIONAL', 'FREQUENT']);
export const PET_PREFERENCES = Object.freeze(['NO_PETS', 'PET_FRIENDLY', 'HAS_PET']);

export const GENDERS = Object.freeze(['MALE', 'FEMALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY']);
export const GENDER_PREFERENCES = Object.freeze(['ANY', 'MALE', 'FEMALE']);

export const PROPERTY_TYPES = Object.freeze([
  'PG',
  'CO_LIVING',
  'SHARED_FLAT',
  'PRIVATE_ROOM',
]);
export const FURNISHING_TYPES = Object.freeze([
  'UNFURNISHED',
  'SEMI_FURNISHED',
  'FULLY_FURNISHED',
]);
export const OWNER_TYPES = Object.freeze(['DIRECT', 'BROKER']);
export const UTILITY_MODES = Object.freeze(['INCLUDED', 'EXTRA', 'SHARED']);

export const LISTING_STATUSES = Object.freeze([
  'ACTIVE',
  'PAUSED',
  'FILLED',
  'FLAGGED',
  'REMOVED',
]);

export const REQUEST_STATUSES = Object.freeze([
  'ACTIVE',
  'PAUSED',
  'FULFILLED',
  'REMOVED',
]);

export const CONNECTION_TARGET_TYPES = Object.freeze(['LISTING', 'FLATMATE_REQUEST']);
export const CONNECTION_STATUSES = Object.freeze(['PENDING', 'ACCEPTED', 'REJECTED']);

export const TARGET_TYPE_TO_MODEL = Object.freeze({
  LISTING: 'Listing',
  FLATMATE_REQUEST: 'FlatmateRequest',
});
