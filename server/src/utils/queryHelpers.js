const EARTH_RADIUS_KM = 6378.1;

export const PUBLIC_USER_PROJECTION = 'name verifiedBadge avatarUrl occupation city gender lifestyle bio';

/**
 * Escapes special regex metacharacters to prevent regex injection / ReDoS.
 */
export function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Case-insensitive regex matcher using escaped literal input.
 */
export function ciContainsRegex(input) {
  return new RegExp(escapeRegex(input.trim()), 'i');
}

/**
 * Splits a comma-separated tag query string into deduplicated lowercase tags.
 */
export function parseCommaTags(rawTags) {
  if (!rawTags) return [];
  return [
    ...new Set(
      String(rawTags)
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
}

/**
 * Builds a MongoDB $near filter (requires a 2dsphere index).
 * Automatically sorts results nearest-first in find().
 */
export function buildGeoNearFilter({ lat, lng, radiusKm }) {
  return {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [Number(lng), Number(lat)],
      },
      $maxDistance: Math.round(Number(radiusKm) * 1000),
    },
  };
}

/**
 * Builds a MongoDB $geoWithin/$centerSphere filter (uses 2dsphere index).
 * Safe to use with countDocuments() and custom sort orders.
 */
export function buildGeoWithinFilter({ lat, lng, radiusKm }) {
  return {
    $geoWithin: {
      $centerSphere: [[Number(lng), Number(lat)], Number(radiusKm) / EARTH_RADIUS_KM],
    },
  };
}

/**
 * Computes great-circle distance in km between two WGS84 points.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

/**
 * Attaches distanceKm to plain serialized documents when geo search coords are present.
 */
export function attachDistance(doc, lat, lng) {
  const obj = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc };
  if (
    lat !== undefined &&
    lng !== undefined &&
    Array.isArray(obj?.location?.coordinates) &&
    obj.location.coordinates.length === 2
  ) {
    const [docLng, docLat] = obj.location.coordinates;
    obj.distanceKm = haversineKm(Number(lat), Number(lng), docLat, docLng);
  }
  return obj;
}

export function buildPaginationMeta({ page, limit, total }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}
