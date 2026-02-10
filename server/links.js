/**
 * Secure link generation and verification.
 * Token payload: loadId, exp (expiry), actions (e.g. ['open','pickup','delivery']).
 */

import jwt from 'jsonwebtoken';

const DEFAULT_EXPIRY_HOURS = 72;
const DEFAULT_ACTIONS = ['open', 'pickup', 'delivery'];

/**
 * Create a signed token for a load. Used to build the driver link.
 */
export function createToken(loadId, options = {}) {
  const {
    expiresInHours = DEFAULT_EXPIRY_HOURS,
    actions = DEFAULT_ACTIONS,
    secret = process.env.JWT_SECRET,
  } = options;

  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET must be set and at least 16 characters');
  }

  const payload = {
    loadId,
    actions,
    iat: Math.floor(Date.now() / 1000),
  };

  return jwt.sign(payload, secret, {
    expiresIn: `${expiresInHours}h`,
  });
}

/**
 * Verify and decode token. Returns payload or throws.
 */
export function verifyToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  return jwt.verify(token, secret);
}

/**
 * Check if token allows the given action.
 */
export function canPerformAction(payload, action) {
  return payload.actions && payload.actions.includes(action);
}
