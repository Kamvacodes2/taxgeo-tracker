const requestStore = new Map();
const blockedIPs = new Set();

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;
const FREE_TIER_LIMIT = 3;

function cleanupOldEntries() {
  const now = Date.now();
  for (const [key, data] of requestStore.entries()) {
    if (now - data.windowStart > WINDOW_MS) {
      requestStore.delete(key);
    }
  }
}

export function getRateLimitInfo(identifier) {
  const now = Date.now();
  const record = requestStore.get(identifier);

  if (!record || now - record.windowStart > WINDOW_MS) {
    return {
      count: 0,
      resetTime: now + WINDOW_MS,
      isBlocked: blockedIPs.has(identifier),
    };
  }

  return {
    count: record.count,
    resetTime: record.windowStart + WINDOW_MS,
    isBlocked: blockedIPs.has(identifier),
  };
}

export function checkRateLimit(identifier) {
  cleanupOldEntries();

  if (blockedIPs.has(identifier)) {
    return {
      success: false,
      reason: 'blocked',
      message: 'Your IP has been blocked. Please contact the administrator.',
    };
  }

  const now = Date.now();
  const record = requestStore.get(identifier);

  if (!record || now - record.windowStart > WINDOW_MS) {
    requestStore.set(identifier, {
      count: 1,
      windowStart: now,
      totalRequests: (record?.totalRequests || 0) + 1,
    });
    return {
      success: true,
      remaining: MAX_REQUESTS_PER_WINDOW - 1,
      totalRequests: (record?.totalRequests || 0) + 1,
    };
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      success: false,
      reason: 'rate_limit',
      message: `Too many requests. Please try again after ${new Date(record.windowStart + WINDOW_MS).toLocaleTimeString()}.`,
      resetTime: record.windowStart + WINDOW_MS,
    };
  }

  record.count++;
  record.totalRequests = (record.totalRequests || record.count) + 1;
  requestStore.set(identifier, record);

  return {
    success: true,
    remaining: MAX_REQUESTS_PER_WINDOW - record.count,
    totalRequests: record.totalRequests,
  };
}

export function blockIP(ip) {
  blockedIPs.add(ip);
}

export function unblockIP(ip) {
  blockedIPs.delete(ip);
}

export { FREE_TIER_LIMIT };
