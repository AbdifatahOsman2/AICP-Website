import 'server-only';

import { randomUUID } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebaseAdmin';

const CHUNK_BYTES = 700_000;
const MAX_PARTS = 12;

function toBuffer(data: unknown): Buffer | null {
  if (Buffer.isBuffer(data)) return data;
  if (data instanceof Uint8Array) return Buffer.from(data);
  if (
    data &&
    typeof data === 'object' &&
    'toBuffer' in data &&
    typeof (data as { toBuffer?: unknown }).toBuffer === 'function'
  ) {
    return (data as { toBuffer: () => Buffer }).toBuffer();
  }
  return null;
}

export async function saveUploadedImage(bytes: Buffer, contentType: string) {
  const id = randomUUID();
  const partCount = Math.ceil(bytes.length / CHUNK_BYTES);
  if (partCount < 1 || partCount > MAX_PARTS) {
    throw new Error('Image is larger than 5 MB. Please compress or resize it before uploading.');
  }

  const ref = getAdminDb().collection('media').doc(id);
  for (let index = 0; index < partCount; index += 1) {
    const start = index * CHUNK_BYTES;
    await ref.collection('parts').doc(String(index)).set({
      data: bytes.subarray(start, start + CHUNK_BYTES),
    });
  }
  await ref.set({
    contentType,
    byteLength: bytes.length,
    partCount,
    createdAt: FieldValue.serverTimestamp(),
  });

  return { url: `/api/media/${id}`, path: `media/${id}` };
}

export async function readUploadedImage(id: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const ref = getAdminDb().collection('media').doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;

  const contentType = String(snap.get('contentType') || '');
  const partCount = Number(snap.get('partCount') || 0);
  if (!contentType.startsWith('image/') || !Number.isInteger(partCount) || partCount < 1 || partCount > MAX_PARTS) {
    return null;
  }

  const parts = await Promise.all(
    Array.from({ length: partCount }, (_, index) => ref.collection('parts').doc(String(index)).get()),
  );
  const chunks: Buffer[] = [];
  for (const part of parts) {
    const bytes = toBuffer(part.get('data'));
    if (!bytes) return null;
    chunks.push(bytes);
  }

  const bytes = Buffer.concat(chunks);
  const expected = Number(snap.get('byteLength') || 0);
  if (expected > 0 && bytes.length !== expected) return null;
  return { bytes, contentType };
}
