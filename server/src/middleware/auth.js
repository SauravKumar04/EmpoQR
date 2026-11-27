import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: 'Authentication required.' });
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch { return res.status(401).json({ message: 'Your session has expired. Please sign in again.' }); }
}

// HTTPS frontend origins need a cross-site cookie when the SPA and API are
// hosted separately (for example, a static host plus Render). Do not rely on
// NODE_ENV alone because hosts do not always populate it.
const deployedOverHttps = config.frontendOrigins.some((origin) => origin.startsWith('https://'));
export const cookieOptions = {
  httpOnly: true, secure: deployedOverHttps || config.nodeEnv === 'production', sameSite: deployedOverHttps || config.nodeEnv === 'production' ? 'none' : 'lax',
  maxAge: 1000 * 60 * 60 * 8,
};
