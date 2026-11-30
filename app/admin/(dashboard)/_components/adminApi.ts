'use client';

export type CmsCollectionName =
  | 'announcements'
  | 'imams'
  | 'programs'
  | 'faqItems'
  | 'stats'
  | 'siteSettings';

export async function saveCmsItem<T extends object>(
  collection: CmsCollectionName,
  data: T,
  id?: string
): Promise<{ id: string; data: T }> {
  const method = id || collection === 'siteSettings' ? 'PUT' : 'POST';
  const res = await fetch('/api/admin/cms', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ collection, id, data }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error ?? 'Failed to save changes.');
  }
  return { id: payload.id, data: payload.data };
}

export async function fetchCmsCollection<T>(
  collection: 'announcements' | 'stats' | 'imams' | 'programs' | 'siteSettings',
): Promise<T> {
  const res = await fetch(`/api/admin/cms?collection=${collection}`, {
    headers: { Accept: 'application/json' },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error ?? 'Failed to load content.');
  }
  return payload.data as T;
}

export async function deleteCmsItem(
  collection: Exclude<CmsCollectionName, 'siteSettings'>,
  id: string
): Promise<void> {
  const res = await fetch('/api/admin/cms', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ collection, id }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error ?? 'Failed to delete item.');
  }
}

export async function seedCmsDefaults(force = false): Promise<{
  seededCollections: string[];
  skippedCollections: string[];
}> {
  const res = await fetch('/api/admin/seed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ force }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error ?? 'Failed to seed Firestore.');
  }
  return payload;
}
