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

    const serviceRegion = await prisma.serviceRegion.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        district: {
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
        },
        _count: {
          select: {
            users: true,
            centres: true,
            offerings: true,
          },
        },
      },
    });

    if (!serviceRegion) {
      return NextResponse.json({ error: 'Service region not found' }, { status: 404 });
    }

    return NextResponse.json(serviceRegion);
  } catch (error) {
    console.error('Failed to fetch service region:', error);
    return NextResponse.json({ error: 'Failed to fetch service region' }, { status: 500 });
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

    const { name, districtId } = await request.json();

    if (!name || !districtId) {
      return NextResponse.json({ error: 'Name and district ID are required' }, { status: 400 });
    }

    // Check if district exists and get related data
    const district = await prisma.district.findUnique({
      where: { id: districtId },
      include: {
        region: {
          include: {
            country: true,
          },
        },
      },
    });

    if (!district) {
      return NextResponse.json({ error: 'District not found' }, { status: 404 });
    }

    // Check if service region exists
    const existingRegion = await prisma.serviceRegion.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!existingRegion) {
      return NextResponse.json({ error: 'Service region not found' }, { status: 404 });
    }

    // Check if service region name already exists in this district (excluding current region)
    const nameExists = await prisma.serviceRegion.findFirst({
      where: {
        name: name.trim(),
        districtId,
        id: { not: parseInt(params.id) },
      },
    });

    if (nameExists) {
      return NextResponse.json({ error: 'Service region with this name already exists in the selected district' }, { status: 400 });
    }

    const serviceRegion = await prisma.serviceRegion.update({
      where: { id: parseInt(params.id) },
      data: {
        name: name.trim(),
        countryId: district.region.countryId,
        regionId: district.regionId,
        districtId,
      },
      include: {
        district: {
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
        },
      },
    });

    return NextResponse.json(serviceRegion);
  } catch (error) {
    console.error('Failed to update service region:', error);
    return NextResponse.json({ error: 'Failed to update service region' }, { status: 500 });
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

    // Check if service region has dependent records
    const serviceRegion = await prisma.serviceRegion.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        _count: {
          select: {
            users: true,
            centres: true,
            offerings: true,
          },
        },
      },
    });

    if (!serviceRegion) {
      return NextResponse.json({ error: 'Service region not found' }, { status: 404 });
    }

    // Check for dependencies
    if (serviceRegion._count.users > 0 || serviceRegion._count.centres > 0 || serviceRegion._count.offerings > 0) {
      return NextResponse.json({
        error: 'Cannot delete service region with existing users, centres, or offerings. Please remove dependencies first.'
      }, { status: 400 });
    }

    await prisma.serviceRegion.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'Service region deleted successfully' });
  } catch (error) {
    console.error('Failed to delete service region:', error);
    return NextResponse.json({ error: 'Failed to delete service region' }, { status: 500 });
  }
}
