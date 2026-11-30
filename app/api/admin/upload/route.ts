import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedAdminSession } from '@/lib/adminSession';
import { isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { saveUploadedImage } from '@/lib/mediaStore';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const admin = await getVerifiedAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Sign in again before uploading a photo.' }, { status: 401 });
  }
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: 'Image storage is not configured yet.' }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'The image could not be read.' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 });
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Please select a valid image file (.jpg, .png, .webp, .gif).' }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: 'Image is larger than 5 MB. Please compress or resize it before uploading.' }, { status: 400 });
  }

  try {
    const saved = await saveUploadedImage(Buffer.from(await file.arrayBuffer()), file.type);
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json({ error: 'Upload failed. Existing image was kept.' }, { status: 500 });
  }
}
