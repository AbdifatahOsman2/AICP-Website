import React from 'react';
import { notFound } from 'next/navigation';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import VisualPreviewClient from './VisualPreviewClient';

export const dynamic = 'force-dynamic';

export default async function VisualPreviewPage() {
  const session = await getVerifiedAdminSession();
  if (!session) notFound();

  return <VisualPreviewClient />;
}
