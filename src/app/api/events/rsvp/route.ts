import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function ensureRsvpColumn() {
  try {
    await prisma.$executeRawUnsafe('ALTER TABLE "public"."EventRegistration" ADD COLUMN IF NOT EXISTS "rsvpStatus" TEXT');
  } catch {}
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });

    const { eventId, status } = await request.json();
    const userId = Number(session.user.id);
    const eid = Number(eventId);
    if (!eid || !['going','maybe','not-going'].includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid input' }, { status: 400 });
    }

    // Persist RSVP status using raw SQL so it works even if Prisma client types are not updated yet
    const persist = async () => {
      await prisma.$executeRaw`ALTER TABLE "public"."EventRegistration" ADD COLUMN IF NOT EXISTS "rsvpStatus" TEXT`;
      await prisma.$executeRaw`INSERT INTO "public"."EventRegistration" ("userId","eventId","rsvpStatus") VALUES (${userId}, ${eid}, ${status}) ON CONFLICT ("userId","eventId") DO UPDATE SET "rsvpStatus" = EXCLUDED."rsvpStatus"`;
    };

    try { await persist(); } catch { await ensureRsvpColumn(); await persist(); }

    if (status === 'going') {
      // Create or return RSVP QR code
      // @ts-ignore
      const existing = await prisma.qRCodeToken.findFirst({ where: { userId, eventId: eid, type: 'RSVP' } });
      if (existing) return NextResponse.json({ success: true, message: 'RSVP saved', qr: existing });

      const { randomBytes, randomUUID } = await import('crypto');
      const token = randomBytes(24).toString('hex');
      const payload = `rsvp:${eid}:${userId}:${randomUUID()}`;
      const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
      // @ts-ignore
      const qr = await prisma.qRCodeToken.create({ data: { userId, eventId: eid, qrCode: payload, token, expiresAt: expires, type: 'RSVP' } });
      return NextResponse.json({ success: true, message: 'RSVP saved', qr });
    } else {
      // maybe or not-going: remove any RSVP QR
      // @ts-ignore
      await prisma.qRCodeToken.deleteMany({ where: { userId, eventId: eid, type: 'RSVP' } });
      return NextResponse.json({ success: true, message: 'RSVP updated' });
    }
  } catch (error) {
    console.error('RSVP error:', error);
    return NextResponse.json({ success: false, message: 'Failed to RSVP' }, { status: 500 });
  }
}
