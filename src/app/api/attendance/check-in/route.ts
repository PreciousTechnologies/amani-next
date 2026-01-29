import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/attendance/check-in
// Body: { qrCode: string; eventId?: number }
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const role = session.user?.role as string | undefined;
    if (!role || (role !== 'ADMIN' && role !== 'LEADER')) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { qrCode, eventId } = await request.json();
    if (!qrCode || typeof qrCode !== 'string' || qrCode.length > 512) {
      return NextResponse.json({ success: false, message: 'Invalid qrCode' }, { status: 400 });
    }

    // Find QR token by exact payload (we store the payload string in qrCode)
    // @ts-ignore - prisma client field name
    const token = await prisma.qRCodeToken.findUnique({
      where: { qrCode },
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, name: true, eventDate: true, location: true } },
      },
    });

    if (!token) {
      return NextResponse.json({ success: false, message: 'QR code not recognized' }, { status: 404 });
    }

    if (token.expiresAt && token.expiresAt < new Date()) {
      return NextResponse.json({ success: false, message: 'QR code expired' }, { status: 410 });
    }

    const qrType = token.type as 'MEMBERSHIP' | 'RSVP' | 'EVENT' | string;

    // Determine user and event for attendance
    let userId: number | null = token.userId ?? null;
    let resolvedEventId: number | null = token.eventId ?? null;

    if (qrType === 'EVENT') {
      // Event-only codes cannot mark attendance without a user context
      return NextResponse.json({ success: false, message: 'Event QR cannot be used to check in a person' }, { status: 400 });
    }

    if (qrType === 'RSVP') {
      if (!userId || !resolvedEventId) {
        return NextResponse.json({ success: false, message: 'Invalid RSVP QR' }, { status: 400 });
      }
    }

    if (qrType === 'MEMBERSHIP') {
      if (!userId) {
        return NextResponse.json({ success: false, message: 'Invalid membership QR' }, { status: 400 });
      }
      if (!eventId || isNaN(Number(eventId))) {
        return NextResponse.json({ success: false, message: 'eventId is required for membership check-in' }, { status: 400 });
      }
      resolvedEventId = Number(eventId);
    }

    // Final validation
    if (!userId || !resolvedEventId) {
      return NextResponse.json({ success: false, message: 'Could not resolve user and event for attendance' }, { status: 400 });
    }

    // Ensure event exists
    const event = await prisma.event.findUnique({ where: { id: resolvedEventId } });
    if (!event) {
      return NextResponse.json({ success: false, message: 'Event not found' }, { status: 404 });
    }

    // Upsert registration and mark attended
    const existing = await prisma.eventRegistration.findUnique({
      where: { userId_eventId: { userId, eventId: resolvedEventId } },
    });

    let registration;
    if (existing) {
      if (existing.attended) {
        registration = existing;
      } else {
        registration = await prisma.eventRegistration.update({
          where: { userId_eventId: { userId, eventId: resolvedEventId } },
          data: { attended: true },
        });
      }
    } else {
      registration = await prisma.eventRegistration.create({
        data: { userId, eventId: resolvedEventId, attended: true },
      });
    }

    return NextResponse.json({
      success: true,
      message: existing?.attended ? 'Already checked in' : 'Checked in successfully',
      data: {
        qrType,
        user: token.user ?? (await prisma.user.findUnique({ select: { id: true, name: true, email: true }, where: { id: userId } })),
        event: { id: event.id, name: event.name, eventDate: event.eventDate, location: event.location },
        registration,
      },
    });
  } catch (error) {
    console.error('Attendance check-in error:', error);
    return NextResponse.json({ success: false, message: 'Failed to check in' }, { status: 500 });
  }
}
