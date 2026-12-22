import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Listing, User } from '../models/index.js';

const DEMO_DOMAIN = '@demo.keypair.local';
const inDays = (d) => new Date(Date.now() + d * 86400000);

const KOLKATA_HOSTS = [
  {
    name: 'Rituparna Sen',
    email: `rituparna${DEMO_DOMAIN}`,
    phone: '+919000000201',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Architect',
    city: 'Kolkata',
    gender: 'FEMALE',
    bio: 'Heritage apartment lover, morning tea enthusiast, keeps shared rooms bright and tidy.',
    lifestyle: {
      sleepSchedule: 'EARLY_BIRD',
      smoking: 'NO',
      drinking: 'OCCASIONAL',
      diet: 'NON_VEG',
      cleanliness: 'HIGH',
      workMode: 'HYBRID',
      guests: 'OCCASIONAL',
      pets: 'PET_FRIENDLY',
      tags: ['clean', 'quiet', 'reader', 'early_riser'],
    },
  },
  {
    name: 'Sourav Banerjee',
    email: `sourav${DEMO_DOMAIN}`,
    phone: '+919000000202',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Software Engineer',
    city: 'Kolkata',
    gender: 'MALE',
    bio: 'Works out of Salt Lake Sector V, enjoys football, gym, and weekend adda over coffee.',
    lifestyle: {
      sleepSchedule: 'FLEXIBLE',
      smoking: 'NO',
      drinking: 'OCCASIONAL',
      diet: 'NON_VEG',
      cleanliness: 'HIGH',
      workMode: 'HYBRID',
      guests: 'OCCASIONAL',
      pets: 'NO_PETS',
      tags: ['wfh', 'gym', 'clean', 'foodie'],
    },
  },
  {
    name: 'Debanjali Roy',
    email: `debanjali${DEMO_DOMAIN}`,
    phone: '+919000000203',
    role: 'USER',
    isEmailVerified: true,
    verifiedBadge: true,
    occupation: 'Research Scholar',
    city: 'Kolkata',
    gender: 'FEMALE',
    bio: 'Calm, respectful flatmate near Jadavpur. Cooks simple meals and prefers quiet evenings.',
    lifestyle: {
      sleepSchedule: 'NIGHT_OWL',
      smoking: 'NO',
      drinking: 'NO',
      diet: 'VEG',
      cleanliness: 'HIGH',
      workMode: 'STUDENT',
      guests: 'NO_GUESTS',
      pets: 'PET_FRIENDLY',
      tags: ['quiet', 'cook_at_home', 'reader', 'minimalist'],
    },
  },
];

function buildKolkataListings(hosts) {
  const rituparna = hosts[`rituparna${DEMO_DOMAIN}`];
  const sourav = hosts[`sourav${DEMO_DOMAIN}`];
  const debanjali = hosts[`debanjali${DEMO_DOMAIN}`];

  return [
    {
      owner: rituparna._id,
      title: 'Sunlit heritage room in 3BHK off Park Street',
      description:
        'Airy private bedroom with tall French balcony windows, queen bed, study desk, and inverter backup. 4 min walk to Park Street Metro, cafes, and bookstores.',
      propertyType: 'SHARED_FLAT',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'FEMALE',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 1,
      totalRooms: 3,
      availableFrom: inDays(3),
      pricing: {
        monthlyRent: 16500,
        securityDeposit: 33000,
        maintenance: 1200,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 850 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'SHARED', estimatedMonthly: 350 },
          gas: { mode: 'SHARED', estimatedMonthly: 250 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: {
        line1: '18 Middleton Row, Park Street',
        area: 'Park Street',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700071',
        landmark: 'Near Park Street Metro',
      },
      location: { type: 'Point', coordinates: [88.3526, 22.5519] },
      amenities: ['wifi', 'balcony', 'ac', 'washing machine', 'fridge', 'power backup'],
      images: ['/images/kolkata-park-street.jpg'],
      lifestyle: rituparna.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: sourav._id,
      title: 'Modern co-living studio desk room in Salt Lake Sector V',
      description:
        'Built for tech professionals working in Sector V IT parks. Features ergonomic desk corner, 300 Mbps fiber, AC, and weekly housekeeping with zero brokerage.',
      propertyType: 'CO_LIVING',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'ANY',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 2,
      totalRooms: 6,
      availableFrom: inDays(2),
      pricing: {
        monthlyRent: 13500,
        securityDeposit: 27000,
        maintenance: 800,
        utilities: {
          electricity: { mode: 'EXTRA', estimatedMonthly: 900 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'INCLUDED', estimatedMonthly: 0 },
          food: { mode: 'EXTRA', estimatedMonthly: 3200 },
        },
      },
      address: {
        line1: 'Block EP & GP, Sector V',
        area: 'Salt Lake Sector V',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700091',
        landmark: 'Near Webel More',
      },
      location: { type: 'Point', coordinates: [88.4339, 22.5726] },
      amenities: ['wifi', 'ac', 'work desk', 'housekeeping', 'cctv', 'power backup'],
      images: ['/images/kolkata-salt-lake.jpg'],
      lifestyle: sourav.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: rituparna._id,
      title: 'Spacious teak-furnished master bedroom in Ballygunge',
      description:
        'Peaceful tree-lined avenue in Ballygunge Place. Private attached balcony with greenery, teak queen bed, full wardrobe, and modular kitchen access.',
      propertyType: 'PRIVATE_ROOM',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'ANY',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 1,
      totalRooms: 2,
      availableFrom: inDays(6),
      pricing: {
        monthlyRent: 18000,
        securityDeposit: 36000,
        maintenance: 1500,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 1000 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'SHARED', estimatedMonthly: 400 },
          gas: { mode: 'SHARED', estimatedMonthly: 300 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: {
        line1: 'Ballygunge Place East',
        area: 'Ballygunge',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700019',
        landmark: 'Near Ballygunge Phari',
      },
      location: { type: 'Point', coordinates: [88.3659, 22.528] },
      amenities: ['wifi', 'balcony', 'ac', 'lift', 'parking', 'washing machine'],
      images: ['/images/kolkata-ballygunge.jpg'],
      lifestyle: rituparna.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: sourav._id,
      title: 'High-rise twin sharing co-living near Eco Park, New Town',
      description:
        'Contemporary apartment in Action Area I overlooking green open views. Includes gym access, rooftop lounge, and security. Managed listing near Axis Mall.',
      propertyType: 'CO_LIVING',
      ownerType: 'BROKER',
      brokerageAmount: 6000,
      genderPreference: 'MALE',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 2,
      totalRooms: 4,
      availableFrom: inDays(1),
      pricing: {
        monthlyRent: 11500,
        securityDeposit: 23000,
        maintenance: 1000,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 700 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'SHARED', estimatedMonthly: 250 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: {
        line1: 'Action Area I, Street 112',
        area: 'New Town',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700156',
        landmark: 'Near Axis Mall',
      },
      location: { type: 'Point', coordinates: [88.4589, 22.5867] },
      amenities: ['wifi', 'gym', 'lift', 'parking', 'cctv', 'ro purifier'],
      images: ['/images/kolkata-new-town.jpg'],
      lifestyle: sourav.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: debanjali._id,
      title: 'Quiet single-occupancy PG near Jadavpur University',
      description:
        'Bright, spotless room ideal for students and researchers. Includes homestyle breakfast and dinner, wooden study table, bookshelf, and high-speed Wi-Fi.',
      propertyType: 'PG',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'FEMALE',
      furnishing: 'SEMI_FURNISHED',
      availableRooms: 2,
      totalRooms: 8,
      availableFrom: inDays(4),
      pricing: {
        monthlyRent: 8500,
        securityDeposit: 12000,
        maintenance: 0,
        utilities: {
          electricity: { mode: 'INCLUDED', estimatedMonthly: 0 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'INCLUDED', estimatedMonthly: 0 },
          food: { mode: 'INCLUDED', estimatedMonthly: 0 },
        },
      },
      address: {
        line1: 'Raja Subodh Chandra Mallick Rd',
        area: 'Jadavpur',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700032',
        landmark: 'Opposite 8B Bus Stand',
      },
      location: { type: 'Point', coordinates: [88.3714, 22.4986] },
      amenities: ['meals included', 'wifi', 'study desk', 'ro purifier', 'cctv'],
      images: ['/images/kolkata-jadavpur.jpg'],
      lifestyle: debanjali.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: rituparna._id,
      title: 'Minimal sunlit 2BHK share in Hindustan Park, Gariahat',
      description:
        'Charming apartment with leafy balcony, warm linen living space, and great South Kolkata cafes right downstairs. Ideal for designers, writers, or hybrid workers.',
      propertyType: 'SHARED_FLAT',
      ownerType: 'DIRECT',
      brokerageAmount: 0,
      genderPreference: 'ANY',
      furnishing: 'FULLY_FURNISHED',
      availableRooms: 1,
      totalRooms: 2,
      availableFrom: inDays(8),
      pricing: {
        monthlyRent: 14500,
        securityDeposit: 29000,
        maintenance: 800,
        utilities: {
          electricity: { mode: 'SHARED', estimatedMonthly: 700 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'SHARED', estimatedMonthly: 350 },
          gas: { mode: 'SHARED', estimatedMonthly: 200 },
          food: { mode: 'EXTRA', estimatedMonthly: 0 },
        },
      },
      address: {
        line1: 'Hindustan Park Lane',
        area: 'Gariahat',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700029',
        landmark: 'Near Gariahat Crossing',
      },
      location: { type: 'Point', coordinates: [88.3639, 22.5186] },
      amenities: ['wifi', 'balcony', 'washing machine', 'fridge', 'kitchen'],
      images: ['/images/kolkata-gariahat.jpg'],
      lifestyle: rituparna.lifestyle,
      status: 'ACTIVE',
    },
    {
      owner: debanjali._id,
      title: 'Clean budget furnished PG room near Tollygunge Metro',
      description:
        'Comfortable private room 5 min from Mahanayak Uttam Kumar (Tollygunge) Metro. Neat wardrobe, shuttered daylight window, purified water, and peaceful neighborhood.',
      propertyType: 'PG',
      ownerType: 'BROKER',
      brokerageAmount: 3500,
      genderPreference: 'ANY',
      furnishing: 'SEMI_FURNISHED',
      availableRooms: 3,
      totalRooms: 9,
      availableFrom: inDays(2),
      pricing: {
        monthlyRent: 7800,
        securityDeposit: 15000,
        maintenance: 300,
        utilities: {
          electricity: { mode: 'EXTRA', estimatedMonthly: 550 },
          water: { mode: 'INCLUDED', estimatedMonthly: 0 },
          wifi: { mode: 'INCLUDED', estimatedMonthly: 0 },
          gas: { mode: 'INCLUDED', estimatedMonthly: 0 },
          food: { mode: 'EXTRA', estimatedMonthly: 2500 },
        },
      },
      address: {
        line1: 'Deshapran Sasmal Road',
        area: 'Tollygunge',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700033',
        landmark: 'Near Tollygunge Metro',
      },
      location: { type: 'Point', coordinates: [88.3453, 22.4945] },
      amenities: ['wifi', 'ro purifier', 'work table', 'cctv', 'laundry'],
      images: ['/images/kolkata-tollygunge.jpg'],
      lifestyle: debanjali.lifestyle,
      status: 'ACTIVE',
    },
  ];
}

async function run() {
  await connectDB(env.MONGO_URI);

  const hosts = {};
  for (const user of KOLKATA_HOSTS) {
    hosts[user.email] = await User.findOneAndUpdate(
      { email: user.email },
      { $setOnInsert: user },
      { upsert: true, new: true }
    );
  }

  const listings = buildKolkataListings(hosts);
  let inserted = 0;
  let updated = 0;
  for (const data of listings) {
    const existing = await Listing.findOne({ title: data.title, 'address.city': 'Kolkata' });
    if (existing) {
      existing.images = data.images;
      await existing.save();
      updated += 1;
    } else {
      await Listing.create(data);
      inserted += 1;
    }
  }

  console.log(`[seed:kolkata] Inserted: ${inserted}, Updated: ${updated}`);
  await disconnectDB();
}

run().catch(async (err) => {
  console.error('[seed:kolkata] Failed:', err);
  await disconnectDB();
  process.exit(1);
});
