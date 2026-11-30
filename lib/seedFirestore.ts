import 'server-only';

import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb, isFirebaseAdminConfigured } from './firebaseAdmin';
import {
  FALLBACK_ANNOUNCEMENTS,
  FALLBACK_FAQ,
  FALLBACK_IMAMS,
  FALLBACK_PROGRAMS,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_STATS,
} from './cmsTypes';

export interface SeedResult {
  seededCollections: string[];
  skippedCollections: string[];
}

/**
 * Populates Firestore with initial defaults for any collection that is currently empty
 * (or overwrites all default IDs when `force` is true).
 */
export async function seedFirestoreDefaults(options: { force?: boolean } = {}): Promise<SeedResult> {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('Firebase Admin SDK is not configured.');
  }

  const db = getAdminDb();
  const force = Boolean(options.force);
  const seededCollections: string[] = [];
  const skippedCollections: string[] = [];

  // 1. siteSettings/main
  const settingsRef = db.collection('siteSettings').doc('main');
  const settingsSnap = await settingsRef.get();
  if (force || !settingsSnap.exists) {
    await settingsRef.set(
      { ...FALLBACK_SITE_SETTINGS, updatedAt: FieldValue.serverTimestamp() },
      { merge: true }
    );
    seededCollections.push('siteSettings');
  } else {
    skippedCollections.push('siteSettings');
  }

  // 2. Array-based collections
  const collections: Array<{ name: string; items: Array<{ id: string } & Record<string, unknown>> }> = [
    { name: 'announcements', items: FALLBACK_ANNOUNCEMENTS.map(x => ({ ...x })) },
    { name: 'imams',         items: FALLBACK_IMAMS.map(x => ({ ...x })) },
    { name: 'programs',      items: FALLBACK_PROGRAMS.map(x => ({ ...x })) },
    { name: 'stats',         items: FALLBACK_STATS.map(x => ({ ...x })) },
    { name: 'faqItems',      items: FALLBACK_FAQ.map(x => ({ ...x })) },
  ];

  for (const col of collections) {
    const existing = await db.collection(col.name).limit(1).get();
    if (!force && !existing.empty) {
      skippedCollections.push(col.name);
      continue;
    }

    const batch = db.batch();
    for (const item of col.items) {
      const { id, ...fields } = item;
      const docRef = db.collection(col.name).doc(id);
      batch.set(docRef, { ...fields, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    }
    await batch.commit();
    seededCollections.push(col.name);
  }

  return { seededCollections, skippedCollections };
}
