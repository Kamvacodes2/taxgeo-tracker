import { NextResponse } from 'next/server';
import { analyzeSearchQuery } from '@/lib/gemini';
import { checkRateLimit } from '@/lib/rateLimit';
import { checkAccessPermission, validateAccessCode } from '@/lib/accessControl';
import { getClientIdentifier, validateSearchQuery, sanitizeInput, addSecurityHeaders } from '@/lib/security';

export async function POST(request) {
  try {
    const identifier = getClientIdentifier(request);
    const body = await request.json();
    const { query, brands, accessCode } = body;

    const validation = validateSearchQuery(query, brands);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const rateLimitResult = checkRateLimit(identifier);
    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: rateLimitResult.message,
          reason: rateLimitResult.reason,
          resetTime: rateLimitResult.resetTime,
        },
        { status: 429 }
      );
    }

    if (accessCode) {
      const codeValidation = validateAccessCode(accessCode, identifier);
      if (!codeValidation.valid) {
        return NextResponse.json(
          {
            error: `Invalid access code: ${codeValidation.reason}`,
            reason: 'invalid_access_code',
          },
          { status: 403 }
        );
      }
    }

    const accessPermission = checkAccessPermission(identifier, rateLimitResult.totalRequests);
    if (!accessPermission.allowed) {
      return NextResponse.json(
        {
          error: accessPermission.message,
          reason: accessPermission.type,
          limit: accessPermission.limit,
          requiresAccessCode: true,
        },
        { status: 403 }
      );
    }

    const sanitizedQuery = sanitizeInput(query);
    const sanitizedBrands = brands.map(b => sanitizeInput(b));

    const analysis = await analyzeSearchQuery(sanitizedQuery, sanitizedBrands);

    const response = NextResponse.json({
      query: sanitizedQuery,
      timestamp: new Date().toISOString(),
      ...analysis,
      meta: {
        requestsRemaining: accessPermission.remaining,
        tier: accessPermission.type,
      },
    });

    return addSecurityHeaders(response);

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze query' },
      { status: 500 }
    );
  }
}