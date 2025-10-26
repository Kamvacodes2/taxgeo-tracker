import { NextResponse } from 'next/server';
import { validateAccessCode } from '@/lib/accessControl';
import { getClientIdentifier, addSecurityHeaders } from '@/lib/security';

export async function POST(request) {
  try {
    const identifier = getClientIdentifier(request);
    const { accessCode } = await request.json();

    if (!accessCode || typeof accessCode !== 'string') {
      return NextResponse.json(
        { error: 'Access code is required' },
        { status: 400 }
      );
    }

    const validation = validateAccessCode(accessCode, identifier);

    if (!validation.valid) {
      return NextResponse.json(
        {
          valid: false,
          reason: validation.reason,
          message: validation.reason === 'invalid'
            ? 'Invalid access code'
            : validation.reason === 'expired'
            ? 'Access code has expired'
            : 'Access code has been fully used',
        },
        { status: 403 }
      );
    }

    const response = NextResponse.json({
      valid: true,
      type: validation.type,
      message: validation.type === 'master'
        ? 'Master access granted - unlimited requests'
        : `Premium access activated - ${validation.remaining} uses remaining on this code`,
    });

    return addSecurityHeaders(response);

  } catch (error) {
    console.error('Validation API Error:', error);
    return NextResponse.json(
      { error: 'Failed to validate access code' },
      { status: 500 }
    );
  }
}
