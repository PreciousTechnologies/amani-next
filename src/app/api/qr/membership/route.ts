import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    const userId = Number(session.user.id);

    // Return existing membership QR if present
    // @ts-ignore - prisma naming for QRCodeToken
    const existing = await prisma.qRCodeToken.findFirst({ where: { userId, type: 'MEMBERSHIP' } });
    if (existing) {
      return NextResponse.json({ success: true, data: existing, message: 'Membership QR already exists' });
    }

    const uuid = (await import('crypto')).randomUUID();
    const token = (await import('crypto')).randomBytes(24).toString('hex');
    const qrPayload = `member:${userId}:${uuid}`;
    const farFuture = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10); // ~10 years

    // @ts-ignore - prisma naming for QRCodeToken
    const created = await prisma.qRCodeToken.create({
      data: { userId, qrCode: qrPayload, token, expiresAt: farFuture, type: 'MEMBERSHIP' as any },
    });

    return NextResponse.json({ success: true, data: created, message: 'Membership QR created' }, { status: 201 });
  } catch (error) {
    console.error('Create membership QR error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create membership QR' }, { status: 500 });
  }
}
