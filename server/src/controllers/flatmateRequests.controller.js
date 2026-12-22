import { FlatmateRequest, User } from '../models/index.js';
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

function isOwnerOrAdmin(doc, user) {
  if (!user) return false;
  return isAdmin(user) || String(doc.user?._id ?? doc.user) === String(user.id);
}

function buildBaseRequestFilter(query, user) {
  const filter = {};

  if (isAdmin(user) && query.status) {
    filter.status = query.status;
  } else {
    filter.status = 'ACTIVE';
  }

  if (query.city) {
    filter.city = ciContainsRegex(query.city);
  }

  if (query.area) {
    filter.targetAreas = ciContainsRegex(query.area);
  }

  if (query.propertyType) {
    filter.preferredPropertyTypes = query.propertyType;
  }

  if (query.preferredGender) {
    filter.preferredGender = query.preferredGender;
  }

  // Budget overlap match: request range [budget.min, budget.max] intersects [minBudget, maxBudget].
  if (query.minBudget !== undefined) {
    filter['budget.max'] = { $gte: query.minBudget };
  }
  if (query.maxBudget !== undefined) {
    filter['budget.min'] = { $lte: query.maxBudget };
  }

  if (query.moveInBefore) {
    filter.moveInDate = { $lte: query.moveInBefore };
  }

  const tags = parseCommaTags(query.tags);
  if (tags.length > 0) {
    filter['lifestyle.tags'] = { $all: tags };
  }

  if (query.q) {
    const regex = ciContainsRegex(query.q);
    filter.$or = [{ title: regex }, { bio: regex }, { city: regex }, { targetAreas: regex }];
  }

  return filter;
}

function getRequestSort(sort, hasGeo) {
  if (sort === 'budget_asc') return { 'budget.min': 1, createdAt: -1 };
  if (sort === 'move_in') return { moveInDate: 1, createdAt: -1 };
  if (sort === 'newest') return { createdAt: -1 };
  return hasGeo ? null : { createdAt: -1 };
}

export async function listFlatmateRequests(req, res) {
  const query = req.query;
  const { page, limit, lat, lng, radiusKm, sort } = query;
  const hasGeo = lat !== undefined && lng !== undefined;
  const useNearSort = hasGeo && (!sort || sort === 'distance');

  const baseFilter = buildBaseRequestFilter(query, req.user);
  const countFilter = hasGeo
    ? { ...baseFilter, location: buildGeoWithinFilter({ lat, lng, radiusKm }) }
    : baseFilter;

  const findFilter = useNearSort
    ? { ...baseFilter, location: buildGeoNearFilter({ lat, lng, radiusKm }) }
    : countFilter;

  const sortSpec = useNearSort ? null : getRequestSort(sort, hasGeo);
  const skip = (page - 1) * limit;

  let findQuery = FlatmateRequest.find(findFilter)
    .populate('user', PUBLIC_USER_PROJECTION)
    .skip(skip)
    .limit(limit);

  if (sortSpec) {
    findQuery = findQuery.sort(sortSpec);
  }

  const [items, total, viewer] = await Promise.all([
    findQuery.exec(),
    FlatmateRequest.countDocuments(countFilter),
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
            doc.lifestyle ?? doc.user?.lifestyle
          );
        }
        return serialized;
      }),
      pagination: buildPaginationMeta({ page, limit, total }),
      ...(hasGeo ? { geo: { lat, lng, radiusKm } } : {}),
    },
  });
}

export async function listMyFlatmateRequests(req, res) {
  const items = await FlatmateRequest.find({
    user: req.user.id,
    status: { $ne: 'REMOVED' },
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      items: items.map((doc) => doc.toJSON()),
    },
  });
}

export async function getFlatmateRequestById(req, res) {
  const requestDoc = await FlatmateRequest.findById(req.params.id).populate(
    'user',
    PUBLIC_USER_PROJECTION
  );

  if (!requestDoc || requestDoc.status === 'REMOVED') {
    throw new AppError('Flatmate request not found', 404, 'REQUEST_NOT_FOUND');
  }

  if (requestDoc.status !== 'ACTIVE' && !isOwnerOrAdmin(requestDoc, req.user)) {
    throw new AppError('Flatmate request not found', 404, 'REQUEST_NOT_FOUND');
  }

  const item = requestDoc.toJSON();
  if (req.user) {
    const viewer = await User.findById(req.user.id).select('lifestyle');
    if (viewer) {
      item.compatibility = computeCompatibility(
        viewer.lifestyle,
        requestDoc.lifestyle ?? requestDoc.user?.lifestyle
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

export async function createFlatmateRequest(req, res) {
  const requestDoc = await FlatmateRequest.create({
    ...req.body,
    user: req.user.id,
    status: 'ACTIVE',
  });

  await requestDoc.populate('user', PUBLIC_USER_PROJECTION);

  res.status(201).json({
    success: true,
    data: {
      item: requestDoc.toJSON(),
    },
  });
}

export async function updateFlatmateRequest(req, res) {
  const requestDoc = await FlatmateRequest.findById(req.params.id);

  if (!requestDoc || requestDoc.status === 'REMOVED') {
    throw new AppError('Flatmate request not found', 404, 'REQUEST_NOT_FOUND');
  }

  if (!isOwnerOrAdmin(requestDoc, req.user)) {
    throw new AppError('You do not have permission to edit this request', 403, 'FORBIDDEN');
  }

  const updates = req.body;
  const topLevelFields = [
    'title',
    'bio',
    'city',
    'targetAreas',
    'location',
    'moveInDate',
    'preferredPropertyTypes',
    'preferredGender',
    'status',
  ];

  for (const field of topLevelFields) {
    if (updates[field] !== undefined) {
      requestDoc[field] = updates[field];
    }
  }

  if (updates.budget) {
    const currentBudget = requestDoc.budget?.toObject?.() ?? requestDoc.budget ?? {};
    requestDoc.budget = { ...currentBudget, ...updates.budget };
  }

  if (updates.lifestyle) {
    const currentLifestyle = requestDoc.lifestyle?.toObject?.() ?? requestDoc.lifestyle ?? {};
    requestDoc.lifestyle = { ...currentLifestyle, ...updates.lifestyle };
  }

  await requestDoc.save();
  await requestDoc.populate('user', PUBLIC_USER_PROJECTION);

  const item = requestDoc.toJSON();
  if (req.user) {
    const viewer = await User.findById(req.user.id).select('lifestyle');
    if (viewer) {
      item.compatibility = computeCompatibility(
        viewer.lifestyle,
        requestDoc.lifestyle ?? requestDoc.user?.lifestyle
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

export async function deleteFlatmateRequest(req, res) {
  const requestDoc = await FlatmateRequest.findById(req.params.id);

  if (!requestDoc || requestDoc.status === 'REMOVED') {
    throw new AppError('Flatmate request not found', 404, 'REQUEST_NOT_FOUND');
  }

  if (!isOwnerOrAdmin(requestDoc, req.user)) {
    throw new AppError('You do not have permission to delete this request', 403, 'FORBIDDEN');
  }

  requestDoc.status = 'REMOVED';
  await requestDoc.save();

  res.status(200).json({
    success: true,
    data: {
      deleted: true,
      id: String(requestDoc._id),
    },
  });
}
