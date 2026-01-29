import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    const userId = Number(session.user.id);

    // @ts-ignore
    const codes = await prisma.qRCodeToken.findMany({
      where: { userId },
      include: { event: { select: { id: true, name: true, eventDate: true } } },
      orderBy: { createdAt: 'desc' }
    });

    const membership = codes.find(c => c.type === 'MEMBERSHIP') || null;
    const rsvps = codes.filter(c => c.type === 'RSVP');

    return NextResponse.json({ success: true, data: { membership, rsvps } });
  } catch (error) {
    console.error('List my QR codes error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch QR codes' }, { status: 500 });
  }
}
