import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });
    }

    const blob = file as Blob;
    const mime = blob.type || 'application/octet-stream';
    if (!mime.startsWith('image/')) {
      return NextResponse.json({ success: false, message: 'Only image uploads are allowed' }, { status: 400 });
    }

    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Basic size limit: 5MB
    if (buffer.length > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, message: 'File too large (max 5MB)' }, { status: 413 });
    }

    // Determine extension from mime
    const ext = mime.split('/')[1] || 'png';
    const fileName = `event_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'events');
    await fs.mkdir(uploadsDir, { recursive: true });
    const filePath = path.join(uploadsDir, fileName);
    await fs.writeFile(filePath, buffer);

    const urlPath = `/uploads/events/${fileName}`;
    return NextResponse.json({ success: true, url: urlPath });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, message: error?.message || 'Upload failed' }, { status: 500 });
  }
}
