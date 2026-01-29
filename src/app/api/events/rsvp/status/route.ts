import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    const userId = Number(session.user.id);
    const regs = await prisma.eventRegistration.findMany({ where: { userId }, select: { eventId: true } });
    const going = regs.map(r => r.eventId);
    return NextResponse.json({ success: true, data: { going } });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e?.message || 'Failed' }, { status: 500 });
  }
}
