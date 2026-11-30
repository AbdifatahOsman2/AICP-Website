import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { SESSION_COOKIE_NAME } from '@/lib/adminGate';
import { getAllowedAdminEmails } from '@/lib/adminSession';

const SESSION_EXPIRY_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

export async function POST(req: NextRequest) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          'Firebase Admin credentials are not configured yet. Add FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY to your environment variables.',
      },
      { status: 503 }
    );
  }

  try {
    const { idToken } = await req.json();

    if (!idToken || typeof idToken !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid idToken.' },
        { status: 400 }
      );
    }

    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifyIdToken(idToken, true);

    const allowedEmails = getAllowedAdminEmails();
    const email = decoded.email?.toLowerCase() ?? '';

    if (!email || !allowedEmails.has(email)) {
      return NextResponse.json(
        {
          error: `Account "${decoded.email ?? 'unknown'}" is not authorized for admin access.`,
        },
        { status: 403 }
      );
    }

    // Auto-sync the `admin: true` custom claim so Storage/Firestore rules work automatically
    if (decoded.admin !== true) {
      const userRecord = await adminAuth.getUser(decoded.uid);
      await adminAuth.setCustomUserClaims(decoded.uid, {
        ...(userRecord.customClaims ?? {}),
        admin: true,
      });
      return NextResponse.json({ success: true, refreshTokenRequired: true });
    }

    // Exchange the verified admin ID token for a 5-day HttpOnly session cookie
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRY_MS,
    });

    const response = NextResponse.json({ success: true });

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge:   SESSION_EXPIRY_MS / 1000,
      path:     '/',
    });

    return response;
  } catch (error) {
    console.error('[/api/auth/session]', error);
    return NextResponse.json(
      { error: 'Failed to create session. Invalid or expired token.' },
      { status: 401 }
    );
  }
}
