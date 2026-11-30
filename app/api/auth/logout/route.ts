import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/adminGate';

function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   0,
    path:     '/',
  });
}

export async function POST(req: NextRequest) {
  const acceptsJson = req.headers.get('accept')?.includes('application/json');
  const response = acceptsJson
    ? NextResponse.json({ success: true })
    : NextResponse.redirect(new URL('/', req.url), 303);

  clearSessionCookie(response);
  return response;
}
