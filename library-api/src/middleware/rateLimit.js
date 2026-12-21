import rateLimit from 'express-rate-limit';

const make = (opts) =>
  rateLimit({
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again later.' },
    ...opts,
  });

// المحاولات الفاشلة فقط هي اللي بتتحسب: حماية من brute force بدون إزعاج المستخدم الشرعي
export const loginLimiter = make({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

export const registerLimiter = make({ windowMs: 60 * 60 * 1000, limit: 10 });
