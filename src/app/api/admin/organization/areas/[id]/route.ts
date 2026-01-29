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
        { error: 'Invalid service area ID' },
        { status: 400 }
      );
    }

    const serviceArea = await prisma.serviceArea.findUnique({
      where: { id },
      include: {
        centre: {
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
          },
        },
        _count: {
          select: {
            zones: true,
            users: true,
            offerings: true,
          },
        },
      },
    });

    if (!serviceArea) {
      return NextResponse.json(
        { error: 'Service area not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(serviceArea);
  } catch (error) {
    console.error('Error fetching service area:', error);
    return NextResponse.json(
      { error: 'Failed to fetch service area' },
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
        { error: 'Invalid service area ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, code, centreId } = body;

    if (!name || !centreId) {
      return NextResponse.json(
        { error: 'Name and centre ID are required' },
        { status: 400 }
      );
    }

    // Verify service area exists
    const existingArea = await prisma.serviceArea.findUnique({
      where: { id },
    });

    if (!existingArea) {
      return NextResponse.json(
        { error: 'Service area not found' },
        { status: 404 }
      );
    }

    // Verify service centre exists
    const serviceCentre = await prisma.serviceCentre.findUnique({
      where: { id: centreId },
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
      },
    });

    if (!serviceCentre) {
      return NextResponse.json(
        { error: 'Service centre not found' },
        { status: 404 }
      );
    }

    // Check if code is unique (excluding current area)
    if (code && code !== existingArea.code) {
      const codeExists = await prisma.serviceArea.findFirst({
        where: {
          code,
          id: { not: id },
        },
      });
      if (codeExists) {
        return NextResponse.json(
          { error: 'Service area code must be unique' },
          { status: 400 }
        );
      }
    }

    const serviceArea = await prisma.serviceArea.update({
      where: { id },
      data: {
        name,
        code: code || existingArea.code,
        centreId,
      },
      include: {
        centre: {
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
          },
        },
        _count: {
          select: {
            zones: true,
            users: true,
            offerings: true,
          },
        },
      },
    });

    return NextResponse.json(serviceArea);
  } catch (error) {
    console.error('Error updating service area:', error);
    return NextResponse.json(
      { error: 'Failed to update service area' },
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
        { error: 'Invalid service area ID' },
        { status: 400 }
      );
    }

    // Check if service area has dependent records
    const area = await prisma.serviceArea.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            zones: true,
            users: true,
            offerings: true,
          },
        },
      },
    });

    if (!area) {
      return NextResponse.json(
        { error: 'Service area not found' },
        { status: 404 }
      );
    }

    // Check for dependencies
    if (area._count.zones > 0 || area._count.users > 0 || area._count.offerings > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete service area with existing zones, users, or offerings. Please reassign or remove dependencies first.'
        },
        { status: 400 }
      );
    }

    await prisma.serviceArea.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Service area deleted successfully' });
  } catch (error) {
    console.error('Error deleting service area:', error);
    return NextResponse.json(
      { error: 'Failed to delete service area' },
      { status: 500 }
    );
  }
}
