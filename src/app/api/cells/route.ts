import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/cells - List cells with optional zone filter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const zoneId = searchParams.get('zoneId');
    const where: any = {};
    if (zoneId) where.zoneId = parseInt(zoneId);

    const cells = await prisma.cell.findMany({
      where,
      include: {
        zone: true,
        leader: { select: { id: true, name: true, email: true } },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: cells });
  } catch (error) {
    console.error('Error fetching cells:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch cells',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
