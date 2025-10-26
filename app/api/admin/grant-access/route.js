import { NextResponse } from 'next/server';
import { createAccessCode, getAccessStats } from '@/lib/accessControl';
import { addSecurityHeaders } from '@/lib/security';

const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || 'change-this-in-production';

export async function POST(request) {
  try {
    const { adminKey, tier, expiresInDays } = await request.json();

    if (!adminKey || adminKey !== ADMIN_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const validTiers = ['basic', 'lifetime'];
    const selectedTier = tier || 'basic';

    if (!validTiers.includes(selectedTier)) {
      return NextResponse.json(
        { error: 'Invalid tier. Must be "basic" or "lifetime"' },
        { status: 400 }
      );
    }

    const result = createAccessCode(
      selectedTier,
      selectedTier === 'lifetime' ? null : (expiresInDays || 30)
    );

    const response = NextResponse.json({
      success: true,
      accessCode: result.code,
      tier: result.tier,
      usesLimit: result.usesLimit === Infinity ? 'Unlimited' : result.usesLimit,
      expiresInDays: selectedTier === 'lifetime' ? 'Never' : (expiresInDays || 30),
      message: `${selectedTier === 'lifetime' ? 'Lifetime' : 'Basic'} access code generated successfully`,
    });

    return addSecurityHeaders(response);

  } catch (error) {
    console.error('Admin API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate access code' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const adminKey = request.headers.get('x-admin-key');

    if (!adminKey || adminKey !== ADMIN_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const stats = getAccessStats();

    const response = NextResponse.json({
      success: true,
      stats,
    });

    return addSecurityHeaders(response);

  } catch (error) {
    console.error('Admin API Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve stats' },
      { status: 500 }
    );
  }
}
