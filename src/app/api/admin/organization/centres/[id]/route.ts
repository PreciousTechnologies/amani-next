import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid service centre ID' },
        { status: 400 }
      );
    }

    const serviceCentre = await prisma.serviceCentre.findUnique({
      where: { id },
      include: {
        serviceRegion: {
          include: {
            district: {
              include: {
                region: {
                  include: {
                    country: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            users: true,
            areas: true,
            offerings: true,
          },
        },
      },
    });

    if (!serviceCentre) {
      return NextResponse.json(
        { error: 'Service centre not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(serviceCentre);
  } catch (error) {
    console.error('Error fetching service centre:', error);
    return NextResponse.json(
      { error: 'Failed to fetch service centre' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid service centre ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, code, serviceRegionId } = body;

    if (!name || !serviceRegionId) {
      return NextResponse.json(
        { error: 'Name and service region ID are required' },
        { status: 400 }
      );
    }

    // Verify service centre exists
    const existingCentre = await prisma.serviceCentre.findUnique({
      where: { id },
    });

    if (!existingCentre) {
      return NextResponse.json(
        { error: 'Service centre not found' },
        { status: 404 }
      );
    }

    // Verify service region exists
    const serviceRegion = await prisma.serviceRegion.findUnique({
      where: { id: serviceRegionId },
      include: {
        district: {
          include: {
            region: {
              include: {
                country: true,
              },
            },
          },
        },
      },
    });

    if (!serviceRegion) {
      return NextResponse.json(
        { error: 'Service region not found' },
        { status: 404 }
      );
    }

    // Check if code is unique (excluding current centre)
    if (code && code !== existingCentre.code) {
      const codeExists = await prisma.serviceCentre.findFirst({
        where: {
          code,
          id: { not: id },
        },
      });
      if (codeExists) {
        return NextResponse.json(
          { error: 'Service centre code must be unique' },
          { status: 400 }
        );
      }
    }

    const serviceCentre = await prisma.serviceCentre.update({
      where: { id },
      data: {
        name,
        code: code || existingCentre.code,
        serviceRegionId,
        countryId: serviceRegion.countryId,
        regionId: serviceRegion.regionId,
        districtId: serviceRegion.districtId,
      },
      include: {
        serviceRegion: {
          include: {
            district: {
              include: {
                region: {
                  include: {
                    country: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            users: true,
            areas: true,
            offerings: true,
          },
        },
      },
    });

    return NextResponse.json(serviceCentre);
  } catch (error) {
    console.error('Error updating service centre:', error);
    return NextResponse.json(
      { error: 'Failed to update service centre' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid service centre ID' },
        { status: 400 }
      );
    }

    // Check if service centre has dependent records
    const centre = await prisma.serviceCentre.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            areas: true,
            offerings: true,
          },
        },
      },
    });

    if (!centre) {
      return NextResponse.json(
        { error: 'Service centre not found' },
        { status: 404 }
      );
    }

    // Check for dependencies
    if (centre._count.users > 0 || centre._count.areas > 0 || centre._count.offerings > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete service centre with existing users, areas, or offerings. Please reassign or remove dependencies first.'
        },
        { status: 400 }
      );
    }

    await prisma.serviceCentre.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Service centre deleted successfully' });
  } catch (error) {
    console.error('Error deleting service centre:', error);
    return NextResponse.json(
      { error: 'Failed to delete service centre' },
      { status: 500 }
    );
  }
}
