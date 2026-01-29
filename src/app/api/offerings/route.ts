import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const offerings = await prisma.sundayOffering.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            firstName: true,
            middleName: true,
            sirName: true,
            registrationNumber: true,
          },
        },
        recordedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { sundayDate: 'desc' },
    });

    return NextResponse.json(offerings);
  } catch (error) {
    console.error('Failed to fetch offerings:', error);
    return NextResponse.json({ error: 'Failed to fetch offerings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      userId,
      sundayDate,
      tithe,
      charity,
      gratitude,
      gospel,
      firstfruits,
      construction,
      others,
      total,
    } = await request.json();

    if (!userId || !sundayDate) {
      return NextResponse.json({ error: 'User ID and Sunday date are required' }, { status: 400 });
    }

    // Get user details for registration number
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { registrationNumber: true },
    });

    const offering = await prisma.sundayOffering.create({
      data: {
        userId,
        registrationNumber: user?.registrationNumber,
        sundayDate: new Date(sundayDate),
        tithe: tithe || 0,
        charity: charity || 0,
        gratitude: gratitude || 0,
        gospel: gospel || 0,
        firstfruits: firstfruits || 0,
        construction: construction || 0,
        others: others || 0,
        total: total || 0,
        recordedById: session.user.id,
      },
    });

    return NextResponse.json(offering, { status: 201 });
  } catch (error) {
    console.error('Failed to create offering:', error);
    return NextResponse.json({ error: 'Failed to create offering' }, { status: 500 });
  }
}
