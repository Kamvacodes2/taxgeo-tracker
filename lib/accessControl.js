import { FREE_TIER_LIMIT } from './rateLimit';

const accessCodes = new Map();
const approvedIPs = new Set();
const premiumUsers = new Map();

const MASTER_ACCESS_CODE = process.env.ADMIN_SECRET_KEY || 'change-this-in-production';

const TIER_LIMITS = {
  free: 3,
  basic: 5,
  lifetime: Infinity,
};

export function generateAccessCode() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function createAccessCode(tier = 'basic', expiresInDays = 30) {
  const code = generateAccessCode();
  const expiresAt = tier === 'lifetime' ? Infinity : Date.now() + (expiresInDays * 24 * 60 * 60 * 1000);
  const usesLimit = tier === 'lifetime' ? Infinity : TIER_LIMITS[tier] || TIER_LIMITS.basic;

  accessCodes.set(code, {
    tier,
    usesRemaining: usesLimit,
    expiresAt,
    createdAt: Date.now(),
    usedBy: new Set(),
  });

  return { code, tier, usesLimit };
}

export function validateAccessCode(code, identifier) {
  if (code === MASTER_ACCESS_CODE) {
    approvedIPs.add(identifier);
    premiumUsers.set(identifier, {
      activatedAt: Date.now(),
      tier: 'lifetime',
      requestsUsed: 0,
      requestsLimit: Infinity,
    });
    return { valid: true, type: 'lifetime', tier: 'lifetime' };
  }

  const codeData = accessCodes.get(code);

  if (!codeData) {
    return { valid: false, reason: 'invalid' };
  }

  if (codeData.expiresAt !== Infinity && Date.now() > codeData.expiresAt) {
    accessCodes.delete(code);
    return { valid: false, reason: 'expired' };
  }

  if (codeData.usesRemaining <= 0) {
    return { valid: false, reason: 'depleted' };
  }

  if (codeData.tier !== 'lifetime') {
    codeData.usesRemaining--;
  }
  codeData.usedBy.add(identifier);
  accessCodes.set(code, codeData);

  const userLimit = codeData.tier === 'lifetime' ? Infinity : TIER_LIMITS[codeData.tier];

  premiumUsers.set(identifier, {
    activatedAt: Date.now(),
    code: code,
    tier: codeData.tier,
    requestsUsed: 0,
    requestsLimit: userLimit,
  });

  return {
    valid: true,
    type: codeData.tier,
    tier: codeData.tier,
    remaining: codeData.usesRemaining,
    requestsLimit: userLimit
  };
}

export function checkAccessPermission(identifier, totalRequests) {
  if (approvedIPs.has(identifier)) {
    return { allowed: true, type: 'lifetime', unlimited: true };
  }

  const userData = premiumUsers.get(identifier);

  if (userData) {
    if (userData.tier === 'lifetime') {
      return { allowed: true, type: 'lifetime', unlimited: true };
    }

    const requestsUsedInTier = userData.requestsUsed || 0;

    if (requestsUsedInTier >= userData.requestsLimit) {
      return {
        allowed: false,
        type: `${userData.tier}_tier_exceeded`,
        limit: userData.requestsLimit,
        message: `Your ${userData.tier} tier limit of ${userData.requestsLimit} requests has been reached. Please request a new access code.`,
      };
    }

    userData.requestsUsed = requestsUsedInTier + 1;
    premiumUsers.set(identifier, userData);

    return {
      allowed: true,
      type: userData.tier,
      unlimited: false,
      remaining: userData.requestsLimit - userData.requestsUsed,
    };
  }

  if (totalRequests >= FREE_TIER_LIMIT) {
    return {
      allowed: false,
      type: 'free_tier_exceeded',
      limit: FREE_TIER_LIMIT,
      message: `Free tier limit of ${FREE_TIER_LIMIT} requests reached. Please enter an access code to continue.`,
    };
  }

  return {
    allowed: true,
    type: 'free',
    remaining: FREE_TIER_LIMIT - totalRequests,
  };
}

export function revokeAccess(identifier) {
  approvedIPs.delete(identifier);
  premiumUsers.delete(identifier);
}

export function getAccessStats() {
  return {
    totalAccessCodes: accessCodes.size,
    approvedIPs: approvedIPs.size,
    premiumUsers: premiumUsers.size,
    tiers: {
      free: FREE_TIER_LIMIT,
      basic: TIER_LIMITS.basic,
      lifetime: 'Unlimited',
    },
    activeCodes: Array.from(accessCodes.entries()).map(([code, data]) => ({
      code: code.substring(0, 8) + '***',
      tier: data.tier,
      usesRemaining: data.usesRemaining === Infinity ? 'Unlimited' : data.usesRemaining,
      expiresAt: data.expiresAt === Infinity ? 'Never' : new Date(data.expiresAt).toISOString(),
      usedByCount: data.usedBy.size,
    })),
  };
}

export { TIER_LIMITS };
