import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = parseInt(context.params.id);
    if (!id) {
      return NextResponse.json({ success: false, message: 'Invalid id' }, { status: 400 });
    }

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true, email: true, role: true } },
        registrations: { include: { user: { select: { id: true, name: true, email: true } } } }
      }
    });

    if (!event) {
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: event });
  } catch (error: any) {
    console.error('Error fetching event by id:', error);
    return NextResponse.json({ success: false, message: error?.message || 'Unknown error' }, { status: 500 });
  }
}
