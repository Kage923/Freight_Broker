import { createLoad, getLoad, listLoads } from '../store.js';
import { createToken } from '../links.js';

/**
 * POST /api/loads
 * Body: pickupLat, pickupLng, pickupRadiusMeters?, deliveryLat, deliveryLng, deliveryRadiusMeters?,
 *       pickupAddress?, deliveryAddress?, expiresInHours?
 * Returns: load + driverLink (full URL with token)
 */
export function postLoad(req, res) {
  try {
    const body = req.body;
    if (
      typeof body.pickupLat !== 'number' ||
      typeof body.pickupLng !== 'number' ||
      typeof body.deliveryLat !== 'number' ||
      typeof body.deliveryLng !== 'number'
    ) {
      return res.status(400).json({
        error: 'pickupLat, pickupLng, deliveryLat, deliveryLng are required numbers',
      });
    }
    const load = createLoad({
      loadId: body.loadId,
      carrier: body.carrier,
      agreedPrice: body.agreedPrice,
      pickupDate: body.pickupDate,
      deliveryDate: body.deliveryDate,
      pickupLat: body.pickupLat,
      pickupLng: body.pickupLng,
      pickupRadiusMeters: body.pickupRadiusMeters,
      deliveryLat: body.deliveryLat,
      deliveryLng: body.deliveryLng,
      deliveryRadiusMeters: body.deliveryRadiusMeters,
      pickupAddress: body.pickupAddress,
      deliveryAddress: body.deliveryAddress,
    });
    const token = createToken(load.id, {
      expiresInHours: body.expiresInHours,
    });
    let baseUrl = (process.env.BASE_URL || '').replace(/\/$/, '');
    if (!baseUrl && req.get('host')) {
      baseUrl = `${req.protocol}://${req.get('host')}`;
    }
    const driverLink = `${baseUrl}/driver.html?token=${encodeURIComponent(token)}`;
    res.status(201).json({
      load: {
        id: load.id,
        status: load.status,
        pickupAddress: load.pickupAddress,
        deliveryAddress: load.deliveryAddress,
        createdAt: load.createdAt,
      },
      driverLink,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to create load' });
  }
}

/**
 * GET /api/loads
 * Returns all loads (for broker tracking list).
 */
export function getLoadsList(req, res) {
  const loads = listLoads();
  res.json({ loads });
}

/**
 * GET /api/loads/:id
 * Returns load (for broker UI / tracking detail).
 */
export function getLoadById(req, res) {
  const load = getLoad(req.params.id);
  if (!load) return res.status(404).json({ error: 'Load not found' });
  res.json(load);
}
