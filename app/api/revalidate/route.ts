import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import { ALL_PUBLIC_CMS_PATHS, revalidateAllCmsPaths } from '@/lib/revalidateCms';

/**
 * Cache revalidation endpoint — called after CMS edits in /admin
 * so public Server Components update immediately.
 */
export async function POST(req: NextRequest) {
  const admin = await getVerifiedAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const allowedSet = new Set(ALL_PUBLIC_CMS_PATHS);
    const requested: string[] = Array.isArray(body?.paths)
      ? body.paths.filter((p: unknown): p is string => typeof p === 'string' && allowedSet.has(p))
      : ALL_PUBLIC_CMS_PATHS;

    const paths = requested.length > 0 ? requested : ALL_PUBLIC_CMS_PATHS;
    revalidateAllCmsPaths(paths);

    return NextResponse.json({ revalidated: paths });
  } catch (error) {
    console.error('[/api/revalidate]', error);
    return NextResponse.json({ error: 'Failed to revalidate' }, { status: 500 });
  }
}
