import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function safeError(error: unknown) {
  const err = error as { name?: string; code?: string; message?: string };
  const message = (err?.message ?? String(error))
    .replace(/-----BEGIN[\s\S]*?-----END[^-]+-----/g, '[redacted]')
    .slice(0, 700);
  return { name: err?.name ?? 'Error', code: err?.code ?? '', message };
}

async function check(label: string, load: () => Promise<unknown>) {
  try {
    await load();
    return { label, ok: true };
  } catch (error) {
    return { label, ok: false, ...safeError(error) };
  }
}

export async function GET() {
  const checks = await Promise.all([
    check('firebase-admin/app', () => import('firebase-admin/app')),
    check('firebase-admin/auth', () => import('firebase-admin/auth')),
    check('firebase-admin/firestore', () => import('firebase-admin/firestore')),
    check('firebase/app', () => import('firebase/app')),
    check('admin setup', async () => {
      const { isFirebaseAdminConfigured, getAdminAuth } = await import('@/lib/firebaseAdmin');
      if (!isFirebaseAdminConfigured()) return;
      getAdminAuth();
    }),
  ]);

  return NextResponse.json({ node: process.version, checks });
}
