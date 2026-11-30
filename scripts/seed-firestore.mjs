import fs from 'node:fs';
import path from 'node:path';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { initFirebaseAdminCli } from './_firebaseCli.mjs';

/**
 * Seeds Firestore with initial Masjid & Madrasah content from lib/cmsDefaults.json.
 * By default, only populates collections that are currently empty.
 * Pass `--force` to overwrite the default document IDs.
 *
 * Usage:
 *   node scripts/seed-firestore.mjs
 *   node scripts/seed-firestore.mjs --force
 */
async function main() {
  const force = process.argv.includes('--force');
  initFirebaseAdminCli();

  const defaultsPath = path.resolve(process.cwd(), 'lib', 'cmsDefaults.json');
  const defaults = JSON.parse(fs.readFileSync(defaultsPath, 'utf8'));
  const db = getFirestore();

  // 1. siteSettings/main
  const settingsRef = db.collection('siteSettings').doc('main');
  const settingsSnap = await settingsRef.get();
  if (force || !settingsSnap.exists) {
    await settingsRef.set(
      { ...defaults.siteSettings, updatedAt: FieldValue.serverTimestamp() },
      { merge: true }
    );
    console.log('Seeded siteSettings/main');
  } else {
    console.log('Skipped siteSettings/main (already exists)');
  }

  // 2. Collections
  const collections = ['announcements', 'imams', 'programs', 'stats', 'faqItems'];
  for (const name of collections) {
    const existing = await db.collection(name).limit(1).get();
    if (!force && !existing.empty) {
      console.log(`Skipped ${name} (already has documents)`);
      continue;
    }

    const batch = db.batch();
    for (const item of defaults[name]) {
      const { id, ...fields } = item;
      batch.set(
        db.collection(name).doc(id),
        { ...fields, updatedAt: FieldValue.serverTimestamp() },
        { merge: true }
      );
    }
    await batch.commit();
    console.log(`Seeded ${name} (${defaults[name].length} docs)`);
  }

  console.log('Firestore seed complete.');
}

main().catch(err => {
  console.error('Seed failed:', err.message || err);
  process.exit(1);
});
