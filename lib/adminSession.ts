import 'server-only';

import { cookies } from 'next/headers';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getAdminAuth, isFirebaseAdminConfigured } from './firebaseAdmin';
import { SESSION_COOKIE_NAME } from './adminGate';

const DEFAULT_ADMIN_EMAIL = 'aicpadmin01@gmail.com';

/**
 * Parses comma-separated ADMIN_EMAILS into a lowercase Set.
 * Defaults to the single authorized admin email when ADMIN_EMAILS is unset.
 */
export function getAllowedAdminEmails(): Set<string> {
  const raw = process.env['ADMIN_EMAILS']?.trim() ?? '';
  if (!raw) return new Set([DEFAULT_ADMIN_EMAIL]);
  const list = raw
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set(list.length > 0 ? list : [DEFAULT_ADMIN_EMAIL]);
}

/**
 * Verifies the Firebase session cookie, enforces `admin: true` custom claim,
 * and enforces ADMIN_EMAILS allowlist membership.
 */
export async function getVerifiedAdminSession(): Promise<DecodedIdToken | null> {
  if (!isFirebaseAdminConfigured()) return null;

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
    if (decoded.admin !== true) return null;

    const allowedEmails = getAllowedAdminEmails();
    const email = decoded.email?.toLowerCase();
    if (!email || !allowedEmails.has(email)) return null;

    return decoded;
  } catch {
    return null;
  }
}
