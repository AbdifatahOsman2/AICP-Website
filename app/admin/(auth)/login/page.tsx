import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { PORTAL_GATE_HEADER, isValidPortalGate } from '@/lib/adminGate';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import { isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

/**
 * Hidden admin login route.
 * Only reachable via internal rewrite from the secret URL configured in ADMIN_LOGIN_PATH.
 */
export default async function AdminLoginPage() {
  const headerList = await headers();
  const gateToken = headerList.get(PORTAL_GATE_HEADER);

  // Reject direct access or forged requests that didn't pass through the secret URL rewrite
  if (!isValidPortalGate(gateToken)) {
    notFound();
  }

  // Already signed in with a valid admin session → go straight to dashboard
  const existingSession = await getVerifiedAdminSession();
  if (existingSession) {
    redirect('/admin');
  }

  return <LoginForm isAdminConfigured={isFirebaseAdminConfigured()} />;
}
