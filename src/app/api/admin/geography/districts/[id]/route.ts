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

    const district = await prisma.district.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        region: {
          include: {
            country: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            users: true,
            serviceRegions: true,
            centres: true,
          },
        },
      },
    });

    if (!district) {
      return NextResponse.json({ error: 'District not found' }, { status: 404 });
    }

    return NextResponse.json(district);
  } catch (error) {
    console.error('Failed to fetch district:', error);
    return NextResponse.json({ error: 'Failed to fetch district' }, { status: 500 });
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

    const { name, regionId, code } = await request.json();

    if (!name || !regionId) {
      return NextResponse.json({ error: 'Name and region ID are required' }, { status: 400 });
    }

    // Check if region exists
    const region = await prisma.region.findUnique({
      where: { id: regionId },
    });

    if (!region) {
      return NextResponse.json({ error: 'Region not found' }, { status: 404 });
    }

    // Check if district exists
    const existingDistrict = await prisma.district.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!existingDistrict) {
      return NextResponse.json({ error: 'District not found' }, { status: 404 });
    }

    // Handle code uniqueness
    let districtCode = code || existingDistrict.code;
    if (code && code !== existingDistrict.code) {
      // Check if new code is unique
      const codeExists = await prisma.district.findFirst({
        where: {
          code,
          id: { not: parseInt(params.id) },
        },
      });
      if (codeExists) {
        return NextResponse.json({ error: 'District code must be unique' }, { status: 400 });
      }
    }

    // Check if district name already exists in this region (excluding current district)
    const nameExists = await prisma.district.findFirst({
      where: {
        name: name.trim(),
        regionId,
        id: { not: parseInt(params.id) },
      },
    });

    if (nameExists) {
      return NextResponse.json({ error: 'District with this name already exists in the selected region' }, { status: 400 });
    }

    const district = await prisma.district.update({
      where: { id: parseInt(params.id) },
      data: {
        name: name.trim(),
        code: districtCode,
        regionId,
      },
      include: {
        region: {
          include: {
            country: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(district);
  } catch (error) {
    console.error('Failed to update district:', error);
    return NextResponse.json({ error: 'Failed to update district' }, { status: 500 });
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

    // Check if district has dependent records
    const district = await prisma.district.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        _count: {
          select: {
            users: true,
            serviceRegions: true,
            centres: true,
          },
        },
      },
    });

    if (!district) {
      return NextResponse.json({ error: 'District not found' }, { status: 404 });
    }

    // Check for dependencies
    if (district._count.users > 0 || district._count.serviceRegions > 0 || district._count.centres > 0) {
      return NextResponse.json({
        error: 'Cannot delete district with existing users, service regions, or centres. Please remove dependencies first.'
      }, { status: 400 });
    }

    await prisma.district.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'District deleted successfully' });
  } catch (error) {
    console.error('Failed to delete district:', error);
    return NextResponse.json({ error: 'Failed to delete district' }, { status: 500 });
  }
}
