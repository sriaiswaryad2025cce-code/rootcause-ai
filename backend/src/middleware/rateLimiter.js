import rateLimit from 'express-rate-limit';

const base = {
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down and try again shortly.' },
};

export const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 300 });

// Stricter limit for login/register to slow down brute force attempts
export const authLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 20 });

// AI analysis is expensive; keep it tight
export const analysisLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 30 });
