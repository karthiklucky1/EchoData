const store = new Map();

function getKey(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  );
}

/**
 * Simple in-memory rate limiter.
 * @param {object} options
 * @param {number} options.limit   max requests per window
 * @param {number} options.window  window duration in ms
 */
export function rateLimit({ limit = 20, window: windowMs = 60_000 } = {}) {
  return function check(req, res) {
    const key = getKey(req);
    const now = Date.now();

    if (!store.has(key)) {
      store.set(key, { count: 1, start: now });
      return true;
    }

    const entry = store.get(key);
    if (now - entry.start > windowMs) {
      store.set(key, { count: 1, start: now });
      return true;
    }

    entry.count += 1;
    if (entry.count > limit) {
      res.status(429).json({ error: 'Too many requests. Please try again later.' });
      return false;
    }

    return true;
  };
}

// Tighter limiter for the AI generation endpoint (costs money per call)
export const generateLimit = rateLimit({ limit: 5, window: 60_000 });

// General API calls — signed URLs, uploads
export const apiLimit = rateLimit({ limit: 30, window: 60_000 });
