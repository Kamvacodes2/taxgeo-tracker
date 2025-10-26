export function getClientIdentifier(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');

  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  if (realIP) {
    return realIP;
  }

  return 'unknown';
}

export function validateSearchQuery(query, brands) {
  if (!query || typeof query !== 'string') {
    return { valid: false, error: 'Query is required and must be a string' };
  }

  if (query.length < 3) {
    return { valid: false, error: 'Query must be at least 3 characters' };
  }

  if (query.length > 200) {
    return { valid: false, error: 'Query must be less than 200 characters' };
  }

  if (!Array.isArray(brands) || brands.length === 0) {
    return { valid: false, error: 'At least one brand is required' };
  }

  if (brands.length > 50) {
    return { valid: false, error: 'Maximum 50 brands allowed' };
  }

  for (const brand of brands) {
    if (typeof brand !== 'string' || brand.length === 0) {
      return { valid: false, error: 'All brands must be non-empty strings' };
    }
    if (brand.length > 100) {
      return { valid: false, error: 'Brand names must be less than 100 characters' };
    }
  }

  return { valid: true };
}

export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;

  return input
    .replace(/[<>]/g, '')
    .trim();
}

export function addSecurityHeaders(response) {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}
