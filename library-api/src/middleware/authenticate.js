import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  try {
    // تحديد الخوارزمية صراحةً يمنع هجوم alg:none / algorithm confusion
    const payload = jwt.verify(token, config.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'library-api',
    });
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please login again.' });
  }
}

// زي authenticate لكن من غير رفض: لو فيه token سليم بنعرّف المستخدم،
// ولو مفيش أو منتهي بنكمل من غير مستخدم (للمسارات العامة زي /contact)
export function optionalAuthenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, config.JWT_SECRET, {
        algorithms: ['HS256'],
        issuer: 'library-api',
      });
      req.user = { id: payload.sub, role: payload.role };
    } catch {
      // token غير سليم: نكمل كزائر من غير ما نفشل الطلب
    }
  }
  next();
}

export const requireRole = (role) => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ message: 'Forbidden.' });
