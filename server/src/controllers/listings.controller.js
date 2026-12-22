import { Listing, User } from '../models/index.js';
import { ROLES } from '../modules/auth/auth.constants.js';
import { computeCompatibility } from '../services/compatibility.service.js';
import { AppError } from '../utils/AppError.js';
import {
  PUBLIC_USER_PROJECTION,
  attachDistance,
  buildGeoNearFilter,
  buildGeoWithinFilter,
  buildPaginationMeta,
  ciContainsRegex,
  parseCommaTags,
} from '../utils/queryHelpers.js';

function isAdmin(user) {
  return user?.role === ROLES.ADMIN;
}

function isOwnerOrAdmin(listing, user) {
  if (!user) return false;
  return isAdmin(user) || String(listing.owner?._id ?? listing.owner) === String(user.id);
}

function buildBaseListingFilter(query, user) {
  const filter = {};

  // Public explore only exposes ACTIVE listings; admins may query other statuses.
  if (isAdmin(user) && query.status) {
    filter.status = query.status;
  } else {
    filter.status = 'ACTIVE';
  }

  if (query.city) {
    filter['address.city'] = ciContainsRegex(query.city);
  }

  if (query.area) {
    filter['address.area'] = ciContainsRegex(query.area);
  }

  if (query.propertyType) {
    filter.propertyType = query.propertyType;
  }

  if (query.ownerType) {
    filter.ownerType = query.ownerType;
  }

  if (query.genderPreference) {
    filter.genderPreference = query.genderPreference;
  }

  if (query.furnishing) {
    filter.furnishing = query.furnishing;
  }

  if (query.minRent !== undefined || query.maxRent !== undefined) {
    filter['pricing.monthlyRent'] = {};
    if (query.minRent !== undefined) {
      filter['pricing.monthlyRent'].$gte = query.minRent;
    }
    if (query.maxRent !== undefined) {
      filter['pricing.monthlyRent'].$lte = query.maxRent;
    }
  }

  const tags = parseCommaTags(query.tags);
  if (tags.length > 0) {
    filter['lifestyle.tags'] = { $all: tags };
  }

  if (query.q) {
    const regex = ciContainsRegex(query.q);
    filter.$or = [
      { title: regex },
      { description: regex },
      { 'address.area': regex },
      { 'address.city': regex },
    ];
  }

  return filter;
}

function getListingSort(sort, hasGeo) {
  if (sort === 'rent_asc') return { 'pricing.monthlyRent': 1, createdAt: -1 };
  if (sort === 'rent_desc') return { 'pricing.monthlyRent': -1, createdAt: -1 };
  if (sort === 'newest') return { createdAt: -1 };
  return hasGeo ? null : { createdAt: -1 };
}

export async function listListings(req, res) {
  const query = req.query;
  const { page, limit, lat, lng, radiusKm, sort } = query;
  const hasGeo = lat !== undefined && lng !== undefined;
  const useNearSort = hasGeo && (!sort || sort === 'distance');

  const baseFilter = buildBaseListingFilter(query, req.user);
  const countFilter = hasGeo
    ? { ...baseFilter, location: buildGeoWithinFilter({ lat, lng, radiusKm }) }
    : baseFilter;

  const findFilter = useNearSort
    ? { ...baseFilter, location: buildGeoNearFilter({ lat, lng, radiusKm }) }
    : countFilter;

  const sortSpec = useNearSort ? null : getListingSort(sort, hasGeo);
  const skip = (page - 1) * limit;

  let findQuery = Listing.find(findFilter)
    .populate('owner', PUBLIC_USER_PROJECTION)
    .skip(skip)
    .limit(limit);

  if (sortSpec) {
    findQuery = findQuery.sort(sortSpec);
  }

  const [items, total, viewer] = await Promise.all([
    findQuery.exec(),
    Listing.countDocuments(countFilter),
    req.user ? User.findById(req.user.id).select('lifestyle') : Promise.resolve(null),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: items.map((doc) => {
        const serialized = attachDistance(doc, lat, lng);
        if (viewer) {
          serialized.compatibility = computeCompatibility(
            viewer.lifestyle,
            doc.lifestyle ?? doc.owner?.lifestyle
          );
        }
        return serialized;
      }),
      pagination: buildPaginationMeta({ page, limit, total }),
      ...(hasGeo ? { geo: { lat, lng, radiusKm } } : {}),
    },
  });
}

export async function listMyListings(req, res) {
  const items = await Listing.find({
    owner: req.user.id,
    status: { $ne: 'REMOVED' },
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      items: items.map((doc) => doc.toJSON()),
    },
  });
}

export async function getListingById(req, res) {
  const listing = await Listing.findById(req.params.id).populate('owner', PUBLIC_USER_PROJECTION);

  if (!listing || listing.status === 'REMOVED') {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.status !== 'ACTIVE' && !isOwnerOrAdmin(listing, req.user)) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  const item = listing.toJSON();
  if (req.user) {
    const viewer = await User.findById(req.user.id).select('lifestyle');
    if (viewer) {
      item.compatibility = computeCompatibility(
        viewer.lifestyle,
        listing.lifestyle ?? listing.owner?.lifestyle
      );
    }
  }

  res.status(200).json({
    success: true,
    data: {
      item,
    },
  });
}

export async function createListing(req, res) {
  const listing = await Listing.create({
    ...req.body,
    owner: req.user.id,
    status: 'ACTIVE',
  });

  await listing.populate('owner', PUBLIC_USER_PROJECTION);

  res.status(201).json({
    success: true,
    data: {
      item: listing.toJSON(),
    },
  });
}

export async function updateListing(req, res) {
  const listing = await Listing.findById(req.params.id);

  if (!listing || listing.status === 'REMOVED') {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (!isOwnerOrAdmin(listing, req.user)) {
    throw new AppError('You do not have permission to edit this listing', 403, 'FORBIDDEN');
  }

  const updates = req.body;
  const topLevelFields = [
    'title',
    'description',
    'propertyType',
    'ownerType',
    'brokerageAmount',
    'genderPreference',
    'furnishing',
    'availableRooms',
    'totalRooms',
    'availableFrom',
    'location',
    'amenities',
    'houseRules',
    'images',
    'status',
  ];

  for (const field of topLevelFields) {
    if (updates[field] !== undefined) {
      listing[field] = updates[field];
    }
  }

  if (updates.address) {
    const currentAddress = listing.address?.toObject?.() ?? listing.address ?? {};
    listing.address = { ...currentAddress, ...updates.address };
  }

  if (updates.lifestyle) {
    const currentLifestyle = listing.lifestyle?.toObject?.() ?? listing.lifestyle ?? {};
    listing.lifestyle = { ...currentLifestyle, ...updates.lifestyle };
  }

  if (updates.pricing) {
    const currentPricing = listing.pricing?.toObject?.() ?? listing.pricing ?? {};
    const currentUtilities = currentPricing.utilities ?? {};
    const nextUtilities = updates.pricing.utilities
      ? { ...currentUtilities }
      : currentUtilities;

    if (updates.pricing.utilities) {
      for (const [key, val] of Object.entries(updates.pricing.utilities)) {
        if (val !== undefined) {
          nextUtilities[key] = { ...(currentUtilities[key] ?? {}), ...val };
        }
      }
    }

    listing.pricing = {
      ...currentPricing,
      ...updates.pricing,
      utilities: nextUtilities,
    };
  }

  await listing.save();
  await listing.populate('owner', PUBLIC_USER_PROJECTION);

  const item = listing.toJSON();
  if (req.user) {
    const viewer = await User.findById(req.user.id).select('lifestyle');
    if (viewer) {
      item.compatibility = computeCompatibility(
        viewer.lifestyle,
        listing.lifestyle ?? listing.owner?.lifestyle
      );
    }
  }

  res.status(200).json({
    success: true,
    data: {
      item,
    },
  });
}

export async function deleteListing(req, res) {
  const listing = await Listing.findById(req.params.id);

  if (!listing || listing.status === 'REMOVED') {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (!isOwnerOrAdmin(listing, req.user)) {
    throw new AppError('You do not have permission to delete this listing', 403, 'FORBIDDEN');
  }

  listing.status = 'REMOVED';
  await listing.save();

  res.status(200).json({
    success: true,
    data: {
      deleted: true,
      id: String(listing._id),
    },
  });
}
