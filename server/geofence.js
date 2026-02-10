/**
 * Geofence validation: check if a point is within radius (meters) of a target.
 * Uses haversine formula for distance on Earth.
 */

const EARTH_RADIUS_M = 6_371_000;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Haversine distance in meters between (lat1, lng1) and (lat2, lng2).
 */
export function distanceMeters(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * Returns true if (lat, lng) is within radiusMeters of (centerLat, centerLng).
 */
export function isWithinGeofence(lat, lng, centerLat, centerLng, radiusMeters) {
  return distanceMeters(lat, lng, centerLat, centerLng) <= radiusMeters;
}
