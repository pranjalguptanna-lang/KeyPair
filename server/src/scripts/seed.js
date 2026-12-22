import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import {
  Connection,
  FlatmateRequest,
  Listing,
  Report,
  User,
} from '../models/index.js';
import { computeCompatibility } from '../services/compatibility.service.js';

const DEMO_DOMAIN = '@demo.keypair.local';
const RESET = process.argv.includes('--reset');

const DEMO_USERS = [
  {
    name: 'Ananya Nair',
    email: `ananya${DEMO_DOMAIN}`,
    phone: '+919000000101',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Product Designer',
    city: 'Bengaluru',
    gender: 'FEMALE',
    bio: 'Morning runner, loves tidy shared kitchens, plants, and quiet weekday evenings.',
    lifestyle: {
      sleepSchedule: 'EARLY_BIRD',
      smoking: 'NO',
      drinking: 'OCCASIONAL',
      diet: 'VEG',
      cleanliness: 'HIGH',
      workMode: 'HYBRID',
      guests: 'OCCASIONAL',
      pets: 'PET_FRIENDLY',
      tags: ['quiet', 'clean', 'early_riser', 'cook_at_home'],
    },
  },
  {
    name: 'Rohan Mehta',
    email: `rohan${DEMO_DOMAIN}`,
    phone: '+919000000102',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Backend Engineer',
    city: 'Bengaluru',
    gender: 'MALE',
    bio: 'Works mostly remote, hits the gym after work, enjoys cooking South Indian meals.',
    lifestyle: {
      sleepSchedule: 'FLEXIBLE',
      smoking: 'NO',
      drinking: 'NO',
      diet: 'EGGETARIAN',
      cleanliness: 'HIGH',
      workMode: 'WFH',
      guests: 'OCCASIONAL',
      pets: 'NO_PETS',
      tags: ['wfh', 'gym', 'clean', 'cook_at_home'],
    },
  },
  {
    name: 'Meera Iyer',
    email: `meera${DEMO_DOMAIN}`,
    phone: '+919000000103',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Data Scientist',
    city: 'Bengaluru',
    gender: 'FEMALE',
    bio: 'Friendly and respectful flatmate. Big fan of board games, weekend hikes, and coffee.',
    lifestyle: {
      sleepSchedule: 'NIGHT_OWL',
      smoking: 'NO',
      drinking: 'OCCASIONAL',
      diet: 'NON_VEG',
      cleanliness: 'MODERATE',
      workMode: 'HYBRID',
      guests: 'OCCASIONAL',
      pets: 'HAS_PET',
      tags: ['social', 'music_lover', 'foodie', 'wfh'],
    },
  },
  {
    name: 'Kabir Verma',
    email: `kabir${DEMO_DOMAIN}`,
    phone: '+919000000104',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: false,
    occupation: 'Startup Ops Manager',
    city: 'Bengaluru',
    gender: 'MALE',
    bio: 'Broker and community host managing furnished co-living suites in East Bengaluru.',
    lifestyle: {
      sleepSchedule: 'FLEXIBLE',
      smoking: 'OCCASIONAL',
      drinking: 'OCCASIONAL',
      diet: 'NON_VEG',
      cleanliness: 'MODERATE',
      workMode: 'OFFICE',
      guests: 'FREQUENT',
      pets: 'PET_FRIENDLY',
      tags: ['social', 'foodie'],
    },
  },
  {
    name: 'KeyPair Admin',
    email: `admin${DEMO_DOMAIN}`,
    phone: '+919000000199',
    role: 'ADMIN',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Platform Moderator',
    city: 'Bengaluru',
    gender: 'PREFER_NOT_TO_SAY',
    bio: 'Official KeyPair moderation account.',
    lifestyle: {
      sleepSchedule: 'FLEXIBLE',
      smoking: 'NO',
      drinking: 'NO',
      diet: 'NO_PREFERENCE',
      cleanliness: 'HIGH',
      workMode: 'HYBRID',
      guests: 'OCCASIONAL',
      pets: 'PET_FRIENDLY',
      tags: ['quiet', 'clean'],
    },
  },
];

function buildListings(usersByEmail) {
  const ananya = usersByEmail[`ananya${DEMO_DOMAIN}`];
  const rohan = usersByEmail[`rohan${DEMO_DOMAIN}`];
  const meera = usersByEmail[`meera${DEMO_DOMAIN}`];
  const kabir = usersByEmail[`kabir${DEMO_DOMAIN}`];
  const inDays = (d) => new Date(Date.now() + d * 86400000);

  return [
    {
      owner: ananya._id,
      title: 'Sunlit private room in 3BHK near Indiranagar 100ft Rd',
      description:
        'Corner room with attached balcony, queen bed, study desk, and inverter backup. 6 min walk to Indiranagar metro and cafes. Looking for a tidy, non-smoking flatmate.',
      propertyType: 'SHARED_FLAT',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'FEMALE',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 1,
      totalRooms: 3,
      availableFrom: inDays(5),
      pricing: {
        monthlyRent: 19500,
        securityDeposit: 50000,
        maintenance: 1500,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 900 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'SHARED', estimatedMonthly: 400 },
          gas: { mode: 'SHARED', estimatedMonthly: 300 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: { line1: '12th Main Road', area: 'Indiranagar', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
      location: { type: 'Point', coordinates: [77.6412, 12.9716] },
      amenities: ['wifi', 'balcony', 'washing machine', 'fridge', 'power backup'],
      lifestyle: ananya.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: rohan._id,
      title: 'Master bedroom with study corner in HSR Sector 2',
      description:
        'Quiet tree-lined lane in HSR Layout. Fast 300 Mbps fiber, ergonomic chair, modular kitchen, and zero owner interference. Ideal for WFH professionals.',
      propertyType: 'PRIVATE_ROOM',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'MALE',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 1,
      totalRooms: 2,
      availableFrom: inDays(10),
      pricing: {
        monthlyRent: 17000,
        securityDeposit: 34000,
        maintenance: 1200,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 800 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'SHARED', estimatedMonthly: 450 },
          gas: { mode: 'SHARED', estimatedMonthly: 250 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: { line1: '27th Main Road, Sector 2', area: 'HSR Layout', city: 'Bengaluru', state: 'Karnataka', pincode: '560102' },
      location: { type: 'Point', coordinates: [77.6412, 12.9116] },
      amenities: ['wifi', 'work desk', 'ro purifier', 'parking', 'fridge'],
      lifestyle: rohan.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: meera._id,
      title: 'Pet-friendly shared flat in Koramangala 4th Block',
      description:
        'Cozy room in a cheerful 3BHK with a golden retriever! Walking distance to Sony Signal, gyms, and parks. Relaxed weekend vibes with clean common spaces.',
      propertyType: 'SHARED_FLAT',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'ANY',
      furnishing: 'SEMI_FURNISHED',
      availableRooms: 1,
      totalRooms: 3,
      availableFrom: inDays(14),
      pricing: {
        monthlyRent: 15500,
        securityDeposit: 35000,
        maintenance: 1000,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 750 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'SHARED', estimatedMonthly: 350 },
          gas: { mode: 'SHARED', estimatedMonthly: 300 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: { line1: '80 Feet Road, 4th Block', area: 'Koramangala', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' },
      location: { type: 'Point', coordinates: [77.6245, 12.9352] },
      amenities: ['wifi', 'pet friendly', 'washing machine', 'gym nearby', 'balcony'],
      lifestyle: meera.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: kabir._id,
      title: 'Modern co-living studio pod in Whitefield ITPL',
      description:
        'Managed co-living space with housekeeping, rooftop lounge, coworking floor, and optional homestyle meals. Close to ITPL and metro station.',
      propertyType: 'CO_LIVING',
      ownerType: 'BROKER',
      brokerageAmount: 10000,
      genderPreference: 'ANY',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 4,
      totalRooms: 12,
      availableFrom: inDays(2),
      pricing: {
        monthlyRent: 14500,
        securityDeposit: 29000,
        maintenance: 0,
        utilities: {
          electricity: { mode: 'EXTRA', estimatedMonthly: 1100 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'INCLUDED', estimatedMonthly: 0 },
          food: { mode: 'EXTRA', estimatedMonthly: 3500 },
        },
      },
      address: { line1: 'ITPL Main Road', area: 'Whitefield', city: 'Bengaluru', state: 'Karnataka', pincode: '560066' },
      location: { type: 'Point', coordinates: [77.7499, 12.9698] },
      amenities: ['wifi', 'housekeeping', 'coworking', 'power backup', 'cctv'],
      lifestyle: kabir.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: ananya._id,
      title: 'Clean single-occupancy PG in BTM 2nd Stage',
      description:
        'Peaceful PG for students and working women with breakfast + dinner included, biometric entry, high-speed Wi-Fi, and laundry room.',
      propertyType: 'PG',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'FEMALE',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 2,
      totalRooms: 10,
      availableFrom: inDays(3),
      pricing: {
        monthlyRent: 12500,
        securityDeposit: 20000,
        maintenance: 0,
        utilities: {
          electricity: { mode: 'INCLUDED', estimatedMonthly: 0 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'INCLUDED', estimatedMonthly: 0 },
          food: { mode: 'INCLUDED', estimatedMonthly: 0 },
        },
      },
      address: { line1: '16th Main, 2nd Stage', area: 'BTM Layout', city: 'Bengaluru', state: 'Karnataka', pincode: '560076' },
      location: { type: 'Point', coordinates: [77.6101, 12.9166] },
      amenities: ['meals included', 'wifi', 'laundry', 'biometric', 'power backup'],
      lifestyle: ananya.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: rohan._id,
      title: 'Executive PG twin sharing in Bellandur Ecospace',
      description:
        'Walkable to RMZ Ecospace with daily housekeeping, power backup, gym access, and dedicated WFH desks on the terrace.',
      propertyType: 'PG',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'MALE',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 3,
      totalRooms: 14,
      availableFrom: inDays(1),
      pricing: {
        monthlyRent: 11000,
        securityDeposit: 22000,
        maintenance: 500,
        utilities: {
          electricity: { mode: 'INCLUDED', estimatedMonthly: 0 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'INCLUDED', estimatedMonthly: 0 },
          food: { mode: 'INCLUDED', estimatedMonthly: 0 },
        },
      },
      address: { line1: 'Outer Ring Road', area: 'Bellandur', city: 'Bengaluru', state: 'Karnataka', pincode: '560103' },
      location: { type: 'Point', coordinates: [77.6762, 12.9255] },
      amenities: ['meals included', 'gym', 'wifi', 'housekeeping', 'power backup'],
      lifestyle: rohan.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: kabir._id,
      title: 'Luxury furnished 1BHK co-living near Ulsoor Lake',
      description:
        'Private co-living apartment with lake breeze, king bed, smart TV, and covered parking. Broker-managed move-in support included.',
      propertyType: 'CO_LIVING',
      ownerType: 'BROKER',
      brokerageAmount: 15000,
      genderPreference: 'ANY',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 1,
      totalRooms: 1,
      availableFrom: inDays(12),
      pricing: {
        monthlyRent: 28000,
        securityDeposit: 60000,
        maintenance: 2500,
        utilities: {
          electricity: { mode: 'EXTRA', estimatedMonthly: 1800 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'EXTRA', estimatedMonthly: 800 },
          gas: { mode: 'EXTRA', estimatedMonthly: 500 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: { line1: 'Halasuru Main Rd', area: 'Ulsoor', city: 'Bengaluru', state: 'Karnataka', pincode: '560008' },
      location: { type: 'Point', coordinates: [77.6285, 12.9817] },
      amenities: ['ac', 'smart tv', 'parking', 'lift', 'power backup'],
      lifestyle: kabir.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: kabir._id,
      title: 'Ultra cheap Koramangala room (demo flagged listing)',
      description:
        'Demo listing intentionally flagged to showcase the Admin moderation queue workflow and open report handling.',
      propertyType: 'PRIVATE_ROOM',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'ANY',
      furnishing: 'UNFURNISHED',
      availableRooms: 1,
      totalRooms: 1,
      availableFrom: inDays(4),
      pricing: {
        monthlyRent: 4500,
        securityDeposit: 45000,
        maintenance: 0,
      },
      address: { line1: 'Demo Street', area: 'Koramangala', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' },
      location: { type: 'Point', coordinates: [77.629, 12.934] },
      amenities: ['wifi'],
      lifestyle: kabir.lifestyle,
      status: 'FLAGGED',
      reportCount: 3,
    },
  ];
}

function buildRequests(usersByEmail) {
  const ananya = usersByEmail[`ananya${DEMO_DOMAIN}`];
  const rohan = usersByEmail[`rohan${DEMO_DOMAIN}`];
  const meera = usersByEmail[`meera${DEMO_DOMAIN}`];
  const inDays = (d) => new Date(Date.now() + d * 86400000);

  return [
    {
      user: ananya._id,
      title: 'Product designer looking for quiet flatmate in Indiranagar / Domlur',
      bio: 'Moving closer to the metro line. Prefer a tidy, vegetarian-friendly home with natural light and respectful quiet hours after 10:30 PM.',
      city: 'Bengaluru',
      targetAreas: ['Indiranagar', 'Domlur', 'Ulsoor'],
      location: { type: 'Point', coordinates: [77.6412, 12.9716] },
      budget: { min: 14000, max: 22000 },
      moveInDate: inDays(15),
      preferredPropertyTypes: ['SHARED_FLAT', 'PRIVATE_ROOM'],
      preferredGender: 'FEMALE',
      lifestyle: ananya.lifestyle,
      status: 'ACTIVE',
    },
    {
      user: rohan._id,
      title: 'Remote engineer seeking clean 2BHK share in HSR or Koramangala',
      bio: 'WFH four days a week, non-smoker, likes cooking healthy meals and keeping common areas spotless. Open to splitting a cook/maid.',
      city: 'Bengaluru',
      targetAreas: ['HSR Layout', 'Koramangala', 'Bellandur'],
      location: { type: 'Point', coordinates: [77.6412, 12.9116] },
      budget: { min: 13000, max: 20000 },
      moveInDate: inDays(20),
      preferredPropertyTypes: ['SHARED_FLAT', 'CO_LIVING'],
      preferredGender: 'MALE',
      lifestyle: rohan.lifestyle,
      status: 'ACTIVE',
    },
    {
      user: meera._id,
      title: 'Pet-friendly flatmate hunt around Koramangala & Indiranagar',
      bio: 'Data scientist relocating from Pune with a very chill dog. Looking for an animal-friendly 2BHK or 3BHK flatmate who enjoys weekend hangouts.',
      city: 'Bengaluru',
      targetAreas: ['Koramangala', 'Indiranagar', 'BTM Layout'],
      location: { type: 'Point', coordinates: [77.6245, 12.9352] },
      budget: { min: 12000, max: 19000 },
      moveInDate: inDays(25),
      preferredPropertyTypes: ['SHARED_FLAT'],
      preferredGender: 'ANY',
      lifestyle: meera.lifestyle,
      status: 'ACTIVE',
    },
  ];
}

async function seed() {
  await connectDB(env.MONGO_URI);

  if (RESET) {
    const existingDemoUsers = await User.find({ email: new RegExp(`${DEMO_DOMAIN}$`) }).select('_id');
    const demoUserIds = existingDemoUsers.map((u) => u._id);
    if (demoUserIds.length) {
      await Promise.all([
        Report.deleteMany({ reporter: { $in: demoUserIds } }),
        Connection.deleteMany({
          $or: [{ requester: { $in: demoUserIds } }, { recipient: { $in: demoUserIds } }],
        }),
        FlatmateRequest.deleteMany({ user: { $in: demoUserIds } }),
        Listing.deleteMany({ owner: { $in: demoUserIds } }),
        User.deleteMany({ _id: { $in: demoUserIds } }),
      ]);
      console.log('[seed] Cleared previous demo dataset.');
    }
  }

  // Upsert demo users idempotently
  const usersByEmail = {};
  for (const data of DEMO_USERS) {
    const user = await User.findOneAndUpdate(
      { email: data.email },
      { $setOnInsert: data },
      { upsert: true, new: true }
    );
    usersByEmail[data.email] = user;
  }

  // Seed listings if none exist for demo users
  const demoUserIds = Object.values(usersByEmail).map((u) => u._id);
  let listings = await Listing.find({ owner: { $in: demoUserIds } });
  if (listings.length === 0) {
    listings = await Listing.insertMany(buildListings(usersByEmail));
    console.log(`[seed] Created ${listings.length} demo listings.`);
  } else {
    console.log(`[seed] Skipping listings (${listings.length} already exist).`);
  }

  // Seed flatmate requests
  let requests = await FlatmateRequest.find({ user: { $in: demoUserIds } });
  if (requests.length === 0) {
    requests = await FlatmateRequest.insertMany(buildRequests(usersByEmail));
    console.log(`[seed] Created ${requests.length} demo flatmate requests.`);
  } else {
    console.log(`[seed] Skipping flatmate requests (${requests.length} already exist).`);
  }

  // Seed sample connections (1 ACCEPTED, 1 PENDING)
  const ananya = usersByEmail[`ananya${DEMO_DOMAIN}`];
  const rohan = usersByEmail[`rohan${DEMO_DOMAIN}`];
  const meera = usersByEmail[`meera${DEMO_DOMAIN}`];
  const hsrListing = listings.find((l) => l.address?.area === 'HSR Layout');
  const indListing = listings.find((l) => l.address?.area === 'Indiranagar');
  const flaggedListing = listings.find((l) => l.status === 'FLAGGED');

  if (hsrListing && ananya) {
    const compat = computeCompatibility(ananya.lifestyle, hsrListing.lifestyle);
    await Connection.findOneAndUpdate(
      { requester: ananya._id, targetType: 'LISTING', targetId: hsrListing._id },
      {
        $setOnInsert: {
          recipient: rohan._id,
          message: 'Hi Rohan! Loved the HSR room — our schedules and tidy habits match great.',
          status: 'ACCEPTED',
          compatibilityScore: compat.score,
          compatibilityBreakdown: compat,
          respondedAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  if (indListing && meera) {
    const compat = computeCompatibility(meera.lifestyle, indListing.lifestyle);
    await Connection.findOneAndUpdate(
      { requester: meera._id, targetType: 'LISTING', targetId: indListing._id },
      {
        $setOnInsert: {
          recipient: ananya._id,
          message: 'Hey Ananya! Checking if the Indiranagar room is still open for next week.',
          status: 'PENDING',
          compatibilityScore: compat.score,
          compatibilityBreakdown: compat,
        },
      },
      { upsert: true }
    );
  }

  // Seed sample open report on the flagged listing
  if (flaggedListing && ananya) {
    await Report.findOneAndUpdate(
      { listing: flaggedListing._id, reporter: ananya._id },
      {
        $setOnInsert: {
          reason: 'HIDDEN_BROKERAGE',
          details: 'Deposit is 10x rent and looks suspicious compared to nearby rooms.',
          status: 'OPEN',
        },
      },
      { upsert: true }
    );
  }

  console.log('[seed] KeyPair demo data ready!');
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('[seed] Failed:', err);
  await disconnectDB();
  process.exit(1);
});
