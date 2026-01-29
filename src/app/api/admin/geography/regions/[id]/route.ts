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
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const region = await prisma.region.findUnique({
      where: { id: parseInt(params.id) },
      select: {
        id: true,
        name: true,
        code: true,
        countryId: true,
        createdAt: true,
        updatedAt: true,
        country: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            districts: true,
            users: true,
          },
        },
      },
    });

    if (!region) {
      return NextResponse.json({ error: 'Region not found' }, { status: 404 });
    }

    return NextResponse.json(region);
  } catch (error) {
    console.error('Failed to fetch region:', error);
    return NextResponse.json({ error: 'Failed to fetch region' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, countryId, code } = await request.json();

    if (!name || !countryId) {
      return NextResponse.json({ error: 'Name and country ID are required' }, { status: 400 });
    }

    // Check if country exists
    const country = await prisma.country.findUnique({
      where: { id: countryId },
    });

    if (!country) {
      return NextResponse.json({ error: 'Country not found' }, { status: 404 });
    }

    // Check if region exists
    const existingRegion = await prisma.region.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!existingRegion) {
      return NextResponse.json({ error: 'Region not found' }, { status: 404 });
    }

    // Handle code uniqueness
    let regionCode = code || existingRegion.code;
    if (code && code !== existingRegion.code) {
      // Check if new code is unique
      const codeExists = await prisma.region.findFirst({
        where: {
          code,
          id: { not: parseInt(params.id) },
        },
      });
      if (codeExists) {
        return NextResponse.json({ error: 'Region code must be unique' }, { status: 400 });
      }
    }

    // Check if region name already exists in this country (excluding current region)
    const nameExists = await prisma.region.findFirst({
      where: {
        name: name.trim(),
        countryId,
        id: { not: parseInt(params.id) },
      },
    });

    if (nameExists) {
      return NextResponse.json({ error: 'Region with this name already exists in the selected country' }, { status: 400 });
    }

    const region = await prisma.region.update({
      where: { id: parseInt(params.id) },
      data: {
        name: name.trim(),
        code: regionCode,
        countryId,
      },
      select: {
        id: true,
        name: true,
        code: true,
        countryId: true,
        createdAt: true,
        updatedAt: true,
        country: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(region);
  } catch (error) {
    console.error('Failed to update region:', error);
    return NextResponse.json({ error: 'Failed to update region' }, { status: 500 });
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

    // Check if region has dependent records
    const region = await prisma.region.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        _count: {
          select: {
            districts: true,
            users: true,
            serviceRegions: true,
            centres: true,
          },
        },
      },
    });

    if (!region) {
      return NextResponse.json({ error: 'Region not found' }, { status: 404 });
    }

    // Check for dependencies
    if (region._count.districts > 0 || region._count.users > 0 || region._count.serviceRegions > 0 || region._count.centres > 0) {
      return NextResponse.json({
        error: 'Cannot delete region with existing districts, users, service regions, or centres. Please remove dependencies first.'
      }, { status: 400 });
    }

    await prisma.region.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'Region deleted successfully' });
  } catch (error) {
    console.error('Failed to delete region:', error);
    return NextResponse.json({ error: 'Failed to delete region' }, { status: 500 });
  }
}
