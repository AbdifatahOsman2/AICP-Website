import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import { isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { seedFirestoreDefaults } from '@/lib/seedFirestore';
import { revalidateAllCmsPaths } from '@/lib/revalidateCms';

export async function POST(req: NextRequest) {
  const admin = await getVerifiedAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin credentials are not configured in environment variables.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const result = await seedFirestoreDefaults({ force: Boolean(body?.force) });
    revalidateAllCmsPaths();
    return NextResponse.json({ success: true, ...result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to seed Firestore.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
