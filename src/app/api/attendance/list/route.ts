import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/attendance/list?eventId=123
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    const role = session.user?.role as string | undefined;
    if (!role || (role !== 'ADMIN' && role !== 'LEADER')) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const eventId = Number(searchParams.get('eventId'));
    if (!eventId) {
      return NextResponse.json({ success: false, message: 'eventId required' }, { status: 400 });
    }
    const records = await prisma.eventRegistration.findMany({
      where: { eventId, attended: true },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        event: { select: { id: true, name: true, eventDate: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: records });
  } catch (error) {
    console.error('Attendance list error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch attendance' }, { status: 500 });
  }
}
