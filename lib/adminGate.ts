export const PORTAL_GATE_HEADER = 'x-aicp-portal-gate';
export const SESSION_COOKIE_NAME = '__session';

/**
 * Normalizes a route path so it starts with a single `/` and has no trailing slash.
 */
export function normalizePortalPath(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : withSlash;
}

/**
 * Computes the server-only internal gate token shared between proxy.ts and the hidden login route.
 */
export function getPortalGateToken(): string {
  const secret = process.env['SESSION_SECRET']?.trim();
  const path   = normalizePortalPath(process.env['ADMIN_LOGIN_PATH']);
  if (!path) return '';
  return secret ? `${secret}:${path}` : `gate:${path}`;
}

export function isValidPortalGate(headerValue: string | null): boolean {
  const expected = getPortalGateToken();
  return Boolean(expected && headerValue && headerValue === expected);
}
