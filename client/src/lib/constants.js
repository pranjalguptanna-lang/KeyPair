export const PROPERTY_TYPES = [
  { value: 'PG', label: 'PG' },
  { value: 'CO_LIVING', label: 'Co-Living' },
  { value: 'SHARED_FLAT', label: 'Shared Flat' },
  { value: 'PRIVATE_ROOM', label: 'Private Room' },
];

export const OWNER_TYPES = [
  { value: 'DIRECT', label: 'Direct Owner' },
  { value: 'BROKER', label: 'Broker' },
];

export const GENDER_PREFERENCES = [
  { value: 'ANY', label: 'Any' },
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
];

export const FURNISHING_TYPES = [
  { value: 'FULLY_FURNISHED', label: 'Fully Furnished' },
  { value: 'SEMI_FURNISHED', label: 'Semi Furnished' },
  { value: 'UNFURNISHED', label: 'Unfurnished' },
];

export const UTILITY_MODES = [
  { value: 'INCLUDED', label: 'Included' },
  { value: 'EXTRA', label: 'Extra' },
  { value: 'SHARED', label: 'Shared' },
];

export const UTILITY_KEYS = [
  { key: 'electricity', label: 'Electricity', defaultMode: 'EXTRA' },
  { key: 'water', label: 'Water', defaultMode: 'INCLUDED' },
  { key: 'wifi', label: 'Wi-Fi', defaultMode: 'SHARED' },
  { key: 'gas', label: 'Gas', defaultMode: 'SHARED' },
  { key: 'food', label: 'Food / Meals', defaultMode: 'EXTRA' },
];

export const LIFESTYLE_OPTIONS = {
  sleepSchedule: [
    { value: 'EARLY_BIRD', label: 'Early Bird' },
    { value: 'FLEXIBLE', label: 'Flexible' },
    { value: 'NIGHT_OWL', label: 'Night Owl' },
  ],
  smoking: [
    { value: 'NO', label: 'Non-smoker' },
    { value: 'OCCASIONAL', label: 'Occasional' },
    { value: 'YES', label: 'Yes' },
  ],
  drinking: [
    { value: 'NO', label: 'No' },
    { value: 'OCCASIONAL', label: 'Occasional' },
    { value: 'YES', label: 'Yes' },
  ],
  diet: [
    { value: 'NO_PREFERENCE', label: 'No Preference' },
    { value: 'VEG', label: 'Vegetarian' },
    { value: 'EGGETARIAN', label: 'Eggetarian' },
    { value: 'NON_VEG', label: 'Non-Veg' },
    { value: 'VEGAN', label: 'Vegan' },
  ],
  cleanliness: [
    { value: 'HIGH', label: 'Very Tidy' },
    { value: 'MODERATE', label: 'Moderate' },
    { value: 'RELAXED', label: 'Relaxed' },
  ],
  workMode: [
    { value: 'WFH', label: 'Work from Home' },
    { value: 'HYBRID', label: 'Hybrid' },
    { value: 'OFFICE', label: 'Office' },
    { value: 'STUDENT', label: 'Student' },
  ],
  guests: [
    { value: 'NO_GUESTS', label: 'No Guests' },
    { value: 'OCCASIONAL', label: 'Occasional' },
    { value: 'FREQUENT', label: 'Frequent' },
  ],
  pets: [
    { value: 'NO_PETS', label: 'No Pets' },
    { value: 'PET_FRIENDLY', label: 'Pet Friendly' },
    { value: 'HAS_PET', label: 'Has a Pet' },
  ],
};

export const CURATED_TAGS = [
  'quiet',
  'wfh',
  'gym',
  'cook_at_home',
  'early_riser',
  'music_lover',
  'gamer',
  'social',
  'minimalist',
  'clean',
  'foodie',
  'reader',
];

export const LOCATION_PRESETS = [
  { id: 'indiranagar', label: 'Indiranagar, Bengaluru', city: 'Bengaluru', area: 'Indiranagar', lat: 12.9716, lng: 77.6412 },
  { id: 'koramangala', label: 'Koramangala, Bengaluru', city: 'Bengaluru', area: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { id: 'hsr', label: 'HSR Layout, Bengaluru', city: 'Bengaluru', area: 'HSR Layout', lat: 12.9116, lng: 77.6412 },
  { id: 'whitefield', label: 'Whitefield, Bengaluru', city: 'Bengaluru', area: 'Whitefield', lat: 12.9698, lng: 77.7499 },
  { id: 'bandra', label: 'Bandra West, Mumbai', city: 'Mumbai', area: 'Bandra West', lat: 19.0596, lng: 72.8295 },
  { id: 'andheri', label: 'Andheri West, Mumbai', city: 'Mumbai', area: 'Andheri West', lat: 19.1364, lng: 72.8296 },
  { id: 'hauz_khas', label: 'Hauz Khas, New Delhi', city: 'New Delhi', area: 'Hauz Khas', lat: 28.5494, lng: 77.2001 },
  { id: 'gurugram', label: 'CyberHub, Gurugram', city: 'Gurugram', area: 'DLF Phase 2', lat: 28.495, lng: 77.0895 },
  { id: 'baner', label: 'Baner, Pune', city: 'Pune', area: 'Baner', lat: 18.559, lng: 73.7868 },
  { id: 'gachibowli', label: 'Gachibowli, Hyderabad', city: 'Hyderabad', area: 'Gachibowli', lat: 17.4401, lng: 78.3489 },
  { id: 'park_street', label: 'Park Street, Kolkata', city: 'Kolkata', area: 'Park Street', lat: 22.5519, lng: 88.3526 },
  { id: 'salt_lake', label: 'Salt Lake Sector V, Kolkata', city: 'Kolkata', area: 'Salt Lake Sector V', lat: 22.5726, lng: 88.4339 },
  { id: 'ballygunge', label: 'Ballygunge, Kolkata', city: 'Kolkata', area: 'Ballygunge', lat: 22.528, lng: 88.3659 },
  { id: 'new_town', label: 'New Town, Kolkata', city: 'Kolkata', area: 'New Town', lat: 22.5867, lng: 88.4589 },
  { id: 'jadavpur', label: 'Jadavpur, Kolkata', city: 'Kolkata', area: 'Jadavpur', lat: 22.4986, lng: 88.3714 },
];

export const DEFAULT_LIFESTYLE = {
  sleepSchedule: 'FLEXIBLE',
  smoking: 'NO',
  drinking: 'NO',
  diet: 'NO_PREFERENCE',
  cleanliness: 'MODERATE',
  workMode: 'HYBRID',
  guests: 'OCCASIONAL',
  pets: 'PET_FRIENDLY',
  tags: [],
};

export function labelFor(list, value) {
  return list.find((item) => item.value === value)?.label ?? value;
}

export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatDateShort(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
