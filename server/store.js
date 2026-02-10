/**
 * In-memory store for loads (MVP). Replace with DB later.
 */

const loads = new Map();

export function createLoad(data) {
  const id = crypto.randomUUID();
  const load = {
    id,
    loadIdDisplay: (data.loadId && String(data.loadId).trim()) ? String(data.loadId).trim() : id.slice(0, 8),
    carrier: data.carrier ?? '',
    agreedPrice: data.agreedPrice ?? '',
    pickupDate: data.pickupDate ?? '',
    deliveryDate: data.deliveryDate ?? '',
    pickupLat: data.pickupLat,
    pickupLng: data.pickupLng,
    pickupRadiusMeters: data.pickupRadiusMeters ?? 500,
    deliveryLat: data.deliveryLat,
    deliveryLng: data.deliveryLng,
    deliveryRadiusMeters: data.deliveryRadiusMeters ?? 500,
    pickupAddress: data.pickupAddress ?? '',
    deliveryAddress: data.deliveryAddress ?? '',
    status: 'created', // created | link_opened | pickup_confirmed | delivered
    openedAt: null,
    pickupConfirmedAt: null,
    deliveredAt: null,
    openedLocation: null,   // { lat, lng, timestamp } — GPS when link was opened
    pickupLocation: null,   // { lat, lng, timestamp } — GPS when pickup confirmed
    deliveryLocation: null, // { lat, lng, timestamp } — GPS when delivery confirmed
    createdAt: new Date().toISOString(),
  };
  loads.set(id, load);
  return load;
}

export function getLoad(id) {
  return loads.get(id) ?? null;
}

/** Return all loads (newest first) for broker tracking. */
export function listLoads() {
  return Array.from(loads.values()).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

export function updateLoadStatus(id, updates) {
  const load = loads.get(id);
  if (!load) return null;
  Object.assign(load, updates);
  return load;
}
