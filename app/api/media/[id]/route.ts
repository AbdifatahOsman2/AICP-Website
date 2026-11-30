import { NextRequest, NextResponse } from 'next/server';
import { isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { readUploadedImage } from '@/lib/mediaStore';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isFirebaseAdminConfigured()) {
    return new NextResponse('Not found', { status: 404 });
  }

  const { id } = await context.params;
  const image = await readUploadedImage(id);
  if (!image) {
    return new NextResponse('Not found', { status: 404 });
  }

  return new NextResponse(new Uint8Array(image.bytes), {
    headers: {
      'Content-Type': image.contentType,
      'Content-Length': String(image.bytes.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
