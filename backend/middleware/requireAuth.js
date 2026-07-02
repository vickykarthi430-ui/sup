import { verifyToken } from '../utils/token.js';

/**
 * Protects an Express route by requiring a valid bearer token issued by
 * POST /api/auth/login. Attaches the decoded user info to req.user.
 */
export default function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please log in again.',
    });
  }

  req.user = payload;
  next();
}
