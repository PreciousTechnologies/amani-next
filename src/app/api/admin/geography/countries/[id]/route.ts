import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, code } = await request.json();
    const countryId = parseInt(params.id);

    if (!name || !code) {
      return NextResponse.json({ error: 'Name and code are required' }, { status: 400 });
    }

    // Check if another country with the same code exists
    const existingCountry = await prisma.country.findFirst({
      where: {
        code: code.toUpperCase(),
        id: { not: countryId },
      },
    });

    if (existingCountry) {
      return NextResponse.json({ error: 'Country code already exists' }, { status: 400 });
    }

    const country = await prisma.country.update({
      where: { id: countryId },
      data: {
        name,
        code: code.toUpperCase(),
      },
    });

    return NextResponse.json(country);
  } catch (error) {
    console.error('Failed to update country:', error);
    return NextResponse.json({ error: 'Failed to update country' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const countryId = parseInt(params.id);

    // Check if country has dependent records
    const regionCount = await prisma.region.count({
      where: { countryId: countryId },
    });

    if (regionCount > 0) {
      return NextResponse.json({
        error: 'Cannot delete country with existing regions. Please delete all regions first.'
      }, { status: 400 });
    }

    await prisma.country.delete({
      where: { id: countryId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete country:', error);
    return NextResponse.json({ error: 'Failed to delete country' }, { status: 500 });
  }
}
