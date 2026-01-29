import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const offering = await prisma.sundayOffering.findUnique({
      where: { id: parseInt(params.id) },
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
    });

    if (!offering) {
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    return NextResponse.json(offering);
  } catch (error) {
    console.error('Failed to fetch offering:', error);
    return NextResponse.json({ error: 'Failed to fetch offering' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const offering = await prisma.sundayOffering.update({
      where: { id: parseInt(params.id) },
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

    return NextResponse.json(offering);
  } catch (error) {
    console.error('Failed to update offering:', error);
    return NextResponse.json({ error: 'Failed to update offering' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.sundayOffering.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'Offering deleted successfully' });
  } catch (error) {
    console.error('Failed to delete offering:', error);
    return NextResponse.json({ error: 'Failed to delete offering' }, { status: 500 });
  }
}
