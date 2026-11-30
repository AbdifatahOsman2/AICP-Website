import React from 'react';
import { notFound } from 'next/navigation';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import { AdminTopBar } from './_components/AdminTopBar';

export const dynamic = 'force-dynamic';

/**
 * Protected dashboard layout.
 * Cryptographically verifies the Firebase session cookie AND `admin: true` claim.
 * Unauthenticated or invalid sessions get 404 (never leaking the secret login path).
 */
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminSession = await getVerifiedAdminSession();
  if (!adminSession) {
    notFound();
  }

  return (
    <div className="admin-shell">
      <AdminTopBar userEmail={adminSession.email} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
