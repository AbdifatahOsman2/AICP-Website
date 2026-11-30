import { NextRequest, NextResponse } from 'next/server';
import {
  PORTAL_GATE_HEADER,
  SESSION_COOKIE_NAME,
  getPortalGateToken,
  normalizePortalPath,
} from '@/lib/adminGate';

/**
 * Next.js 16 Proxy — hides the admin portal behind a secret URL.
 *
 * 1. Requests to the secret URL (`ADMIN_LOGIN_PATH`) rewrite internally to `/admin/login`.
 * 2. Direct requests to `/admin/login` are rewritten to 404 so the login URL stays secret.
 * 3. Requests to `/admin` or `/admin/*` without a session cookie rewrite to 404 (no redirect leak).
 *    Cryptographic session + custom-claim verification happens in the admin Server Components.
 */
export function proxy(request: NextRequest) {
  const rawPathname = request.nextUrl.pathname;
  const pathname =
    rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname;

  const secretLoginPath = normalizePortalPath(process.env['ADMIN_LOGIN_PATH']);

  // 1. Secret URL -> rewrite internally to the hidden login page
  if (secretLoginPath && pathname === secretLoginPath) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(PORTAL_GATE_HEADER, getPortalGateToken());

    const response = NextResponse.rewrite(new URL('/admin/login', request.url), {
      request: { headers: requestHeaders },
    });
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

  // 2. Block direct access to the internal login route
  if (pathname === '/admin/login') {
    return NextResponse.rewrite(new URL('/__not_found__', request.url));
  }

  // 3. Protect all /admin routes stealthily
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const hasSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

    if (!hasSessionCookie) {
      return NextResponse.rewrite(new URL('/__not_found__', request.url));
    }

    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|txt|xml)$).*)',
  ],
};
