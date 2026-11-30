import 'server-only';

import { revalidatePath, revalidateTag } from 'next/cache';

export const ALL_PUBLIC_CMS_PATHS = [
  '/',
  '/about',
  '/community',
  '/community-aid',
  '/donate',
  '/education',
  '/faq',
  '/imams',
  '/blessed-hour',
  '/helping-those-in-need',
  '/join-us-for-salah',
];

export function revalidateAllCmsPaths(paths: string[] = ALL_PUBLIC_CMS_PATHS) {
  revalidateTag('cms', { expire: 0 });
  for (const p of paths) {
    revalidatePath(p);
  }
}
