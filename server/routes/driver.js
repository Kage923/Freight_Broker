import { getLoad, updateLoadStatus } from '../store.js';
import { verifyToken, canPerformAction } from '../links.js';
import { isWithinGeofence } from '../geofence.js';

/**
 * GET /api/driver/load
 * Query: token (JWT)
 * Returns load info for driver page (no sensitive broker data).
 */
export function getDriverLoad(req, res) {
  const token = req.query.token;
  if (!token) return res.status(400).json({ error: 'token required' });

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired link' });
  }

  const load = getLoad(payload.loadId);
  if (!load) return res.status(404).json({ error: 'Load not found' });

  res.json({
    loadId: load.id,
    status: load.status,
    pickupAddress: load.pickupAddress,
    deliveryAddress: load.deliveryAddress,
    canConfirmPickup: load.status === 'created' || load.status === 'link_opened',
    canConfirmDelivery: load.status === 'pickup_confirmed',
  });
}

/**
 * POST /api/driver/event
 * Body: token, event ('opened' | 'pickup' | 'delivery'), lat, lng, timestamp (ISO string)
 * Validates geofence for pickup/delivery. Returns success/failure.
 */
export function postDriverEvent(req, res) {
  const { token, event, lat, lng, timestamp } = req.body;
  if (!token || !event) {
    return res.status(400).json({ error: 'token and event required' });
  }
  if (!['opened', 'pickup', 'delivery'].includes(event)) {
    return res.status(400).json({ error: 'event must be opened, pickup, or delivery' });
  }
  const numLat = Number(lat);
  const numLng = Number(lng);
  if (Number.isNaN(numLat) || Number.isNaN(numLng)) {
    return res.status(400).json({ error: 'lat and lng must be numbers' });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired link' });
  }
  if (!canPerformAction(payload, event === 'opened' ? 'open' : event)) {
    return res.status(403).json({ error: 'Action not allowed for this link' });
  }

  const load = getLoad(payload.loadId);
  if (!load) return res.status(404).json({ error: 'Load not found' });

  const ts = timestamp || new Date().toISOString();
  const eventPayload = { lat: numLat, lng: numLng, timestamp: ts };

  if (event === 'opened') {
    updateLoadStatus(load.id, {
      status: 'link_opened',
      openedAt: ts,
      openedLocation: { lat: numLat, lng: numLng, timestamp: ts },
    });
    return res.json({
      success: true,
      event: 'opened',
      message: 'Location recorded',
      status: 'link_opened',
    });
  }

  if (event === 'pickup') {
    if (load.status !== 'created' && load.status !== 'link_opened') {
      return res.status(400).json({
        success: false,
        error: 'Pickup was already confirmed',
      });
    }
    const within = isWithinGeofence(
      numLat,
      numLng,
      load.pickupLat,
      load.pickupLng,
      load.pickupRadiusMeters
    );
    if (!within) {
      return res.status(400).json({
        success: false,
        error: 'You must be at the pickup location to confirm',
        withinGeofence: false,
      });
    }
    updateLoadStatus(load.id, {
      status: 'pickup_confirmed',
      pickupConfirmedAt: ts,
      pickupLocation: { lat: numLat, lng: numLng, timestamp: ts },
    });
    return res.json({
      success: true,
      event: 'pickup',
      message: 'Pickup confirmed',
      status: 'pickup_confirmed',
    });
  }

  if (event === 'delivery') {
    if (load.status !== 'pickup_confirmed') {
      return res.status(400).json({
        success: false,
        error: 'Confirm pickup first',
      });
    }
    const within = isWithinGeofence(
      numLat,
      numLng,
      load.deliveryLat,
      load.deliveryLng,
      load.deliveryRadiusMeters
    );
    if (!within) {
      return res.status(400).json({
        success: false,
        error: 'You must be at the delivery location to confirm',
        withinGeofence: false,
      });
    }
    updateLoadStatus(load.id, {
      status: 'delivered',
      deliveredAt: ts,
      deliveryLocation: { lat: numLat, lng: numLng, timestamp: ts },
    });
    return res.json({
      success: true,
      event: 'delivery',
      message: 'Delivery confirmed',
      status: 'delivered',
    });
  }

  res.status(400).json({ error: 'Unknown event' });
}
