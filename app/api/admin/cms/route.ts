import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { revalidateAllCmsPaths } from '@/lib/revalidateCms';
import { mergeSiteSettings, getAdminAnnouncements, getAdminImams, getAdminPrograms, getAdminSiteSettings, getAdminStats } from '@/lib/cms';
import {
  AnnouncementAudience,
  safeHref,
} from '@/lib/cmsTypes';

const ALLOWED_COLLECTIONS = new Set([
  'announcements',
  'imams',
  'programs',
  'faqItems',
  'stats',
  'siteSettings',
]);

function str(val: unknown, maxLen = 4000): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function num(val: unknown, fallback = 0): number {
  const parsed = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function bool(val: unknown, fallback = false): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function audienceVal(val: unknown): AnnouncementAudience {
  if (val === 'Masjid' || val === 'Madrasah' || val === 'Community') return val;
  return 'Masjid';
}

function sanitizePayload(collection: string, raw: Record<string, unknown>) {
  if (collection === 'announcements') {
    const title = str(raw.title, 140);
    if (!title) throw new Error('Title is required.');

    return {
      title,
      audience:         audienceVal(raw.audience),
      category:         str(raw.category, 60),
      icon:             str(raw.icon, 60) || 'fas fa-bullhorn',
      date:             str(raw.date, 60),
      description:      str(raw.description, 1000),
      imageUrl:         safeHref(str(raw.imageUrl, 1000), '/hero.webp'),
      imageStoragePath: str(raw.imageStoragePath, 300),
      href:             safeHref(str(raw.href, 500), '/community'),
      order:            num(raw.order, 0),
      published:        bool(raw.published, false),
    };
  }

  if (collection === 'imams') {
    const name = str(raw.name, 120);
    if (!name) throw new Error('Imam name is required.');

    const highlights = Array.isArray(raw.highlights)
      ? raw.highlights.map(h => str(h, 240)).filter(Boolean)
      : [];

    return {
      name,
      title:            str(raw.title, 120),
      imageUrl:         safeHref(str(raw.imageUrl, 1000), '/nga.webp'),
      imageStoragePath: str(raw.imageStoragePath, 300),
      description:      str(raw.description, 2500),
      highlights,
      order:            num(raw.order, 0),
      published:        bool(raw.published, false),
    };
  }

  if (collection === 'programs') {
    const title = str(raw.title, 120);
    if (!title) throw new Error('Program title is required.');

    return {
      icon:        str(raw.icon, 60) || 'fas fa-mosque',
      title,
      description: str(raw.description, 1200),
      ages:        str(raw.ages, 60),
      order:       num(raw.order, 0),
      published:   bool(raw.published, false),
    };
  }

  if (collection === 'faqItems') {
    const question = str(raw.question, 300);
    const answer   = str(raw.answer, 3000);
    if (!question || !answer) throw new Error('Both question and answer are required.');

    return {
      category:  str(raw.category, 80) || 'General',
      question,
      answer,
      order:     num(raw.order, 0),
      published: bool(raw.published, false),
    };
  }

  if (collection === 'stats') {
    const label = str(raw.label, 80);
    if (!label) throw new Error('Stat label is required.');

    return {
      value:  Math.max(0, Math.round(num(raw.value, 0))),
      suffix: str(raw.suffix, 10),
      label,
      order:  num(raw.order, 0),
    };
  }

  throw new Error('Unsupported collection');
}

async function ensureAuthorized() {
  const admin = await getVerifiedAdminSession();
  if (!admin) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  if (!isFirebaseAdminConfigured()) {
    return {
      error: NextResponse.json(
        { error: 'Firebase Admin credentials are not configured yet in environment variables.' },
        { status: 503 }
      ),
    };
  }
  return { admin };
}

async function writeSiteSettings(raw: Record<string, unknown>, updatedBy: string) {
  const ref = getAdminDb().collection('siteSettings').doc('main');
  const snap = await ref.get();
  const data = mergeSiteSettings(snap.exists ? snap.data() : undefined, raw);
  await ref.set(
    { ...data, updatedAt: FieldValue.serverTimestamp(), updatedBy },
    { merge: true },
  );
  return data;
}

export async function GET(req: NextRequest) {
  const auth = await ensureAuthorized();
  if ('error' in auth) return auth.error;

  const collection = str(req.nextUrl.searchParams.get('collection'), 40);
  try {
    if (collection === 'siteSettings') {
      return NextResponse.json({ data: await getAdminSiteSettings() });
    }
    if (collection === 'announcements') {
      return NextResponse.json({ data: await getAdminAnnouncements() });
    }
    if (collection === 'stats') {
      return NextResponse.json({ data: await getAdminStats() });
    }
    if (collection === 'imams') {
      return NextResponse.json({ data: await getAdminImams() });
    }
    if (collection === 'programs') {
      return NextResponse.json({ data: await getAdminPrograms() });
    }
    return NextResponse.json({ error: 'Invalid collection.' }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to load content.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await ensureAuthorized();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const collection = str(body?.collection, 40);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      return NextResponse.json({ error: 'Invalid collection.' }, { status: 400 });
    }

    const updatedBy = auth.admin.email ?? auth.admin.uid;
    if (collection === 'siteSettings') {
      const data = await writeSiteSettings(body?.data ?? {}, updatedBy);
      revalidateAllCmsPaths();
      return NextResponse.json({ success: true, id: 'main', data });
    }

    const data = sanitizePayload(collection, body?.data ?? {});
    const ref = await getAdminDb().collection(collection).add({
      ...data,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy,
    });

    revalidateAllCmsPaths();
    return NextResponse.json({ success: true, id: ref.id, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save item.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await ensureAuthorized();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const collection = str(body?.collection, 40);
    const id = str(body?.id, 120);

    if (!ALLOWED_COLLECTIONS.has(collection)) {
      return NextResponse.json({ error: 'Invalid collection.' }, { status: 400 });
    }
    const targetId = collection === 'siteSettings' ? 'main' : id;
    if (!targetId) {
      return NextResponse.json({ error: 'Missing document id.' }, { status: 400 });
    }

    const updatedBy = auth.admin.email ?? auth.admin.uid;
    const data = collection === 'siteSettings'
      ? await writeSiteSettings(body?.data ?? {}, updatedBy)
      : sanitizePayload(collection, body?.data ?? {});

    if (collection !== 'siteSettings') {
      await getAdminDb()
        .collection(collection)
        .doc(targetId)
        .set(
          { ...data, updatedAt: FieldValue.serverTimestamp(), updatedBy },
          { merge: true }
        );
    }

    revalidateAllCmsPaths();
    return NextResponse.json({ success: true, id: targetId, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update item.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await ensureAuthorized();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const collection = str(body?.collection, 40);
    const id = str(body?.id, 120);

    if (!ALLOWED_COLLECTIONS.has(collection) || collection === 'siteSettings') {
      return NextResponse.json({ error: 'Collection cannot be deleted.' }, { status: 400 });
    }
    if (!id) {
      return NextResponse.json({ error: 'Missing document id.' }, { status: 400 });
    }

    await getAdminDb().collection(collection).doc(id).delete();
    revalidateAllCmsPaths();
    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete item.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
