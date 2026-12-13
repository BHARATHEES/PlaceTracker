import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// Read lazily so dotenv.config() has run by the time a request arrives.
function getSecret() {
  return process.env.JWT_SECRET || 'replace-with-a-secure-secret';
}

/**
 * Extracts the JWT from the HttpOnly cookie 'pt_session'.
 * Verifies it and attaches the user to req.user.
 */
export async function requireAuth(req, res, next) {
  const token = req.cookies?.pt_session;
  if (!token) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
  }

  try {
    const decoded = jwt.verify(token, getSecret());
    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not found or inactive' } });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid or expired session' } });
    }
    next(err);
  }
}

/**
 * Role guard: ensures the authenticated user has the required role.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } });
    }
    next();
  };
}
