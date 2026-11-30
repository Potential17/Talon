// ============================================
// config/rateLimiter.js — Rate Limiting Configuration
// ============================================
// PURPOSE: Prevents API abuse by limiting how many requests
//          a single IP address can make in a time window.
//
// WHY RATE LIMITING?
//   Without it, a single client could:
//   - Flood the server with thousands of requests (DoS attack)
//   - Scrape all your data rapidly
//   - Brute-force endpoints
//
// HOW IT WORKS:
//   - Each IP gets a "request budget" per time window
//   - Once exhausted, further requests get 429 (Too Many Requests)
//   - Budget resets after the window expires
//
// HEADERS ADDED TO EVERY RESPONSE:
//   RateLimit-Limit:     Total requests allowed per window
//   RateLimit-Remaining: Requests left in current window
//   RateLimit-Reset:     Seconds until the window resets
// ============================================

const rateLimit = require('express-rate-limit');

// ---- Global Limiter ----
// Applies to ALL routes — generous limit for normal usage
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15-minute window
  max: 100,                    // Max 100 requests per 15 min per IP
  standardHeaders: 'draft-8',  // Send RateLimit-* headers
  legacyHeaders: false,        // Don't send X-RateLimit-* (deprecated)
  message: {
    success: false,
    message: 'Too many requests. Please try again after 15 minutes.',
  },
});

// ---- Strict Limiter ----
// For write operations (POST, PUT, DELETE) — tighter limit
// Prevents rapid creation/deletion of data
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15-minute window
  max: 30,                     // Max 30 write requests per 15 min per IP
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many write requests. Please slow down and try again later.',
  },
});

module.exports = { globalLimiter, writeLimiter };
