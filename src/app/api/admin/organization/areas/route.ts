import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const serviceAreas = await prisma.serviceArea.findMany({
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
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(serviceAreas);
  } catch (error) {
    console.error('Error fetching service areas:', error);
    return NextResponse.json(
      { error: 'Failed to fetch service areas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, centreId } = body;

    if (!name || !centreId) {
      return NextResponse.json(
        { error: 'Name and centre ID are required' },
        { status: 400 }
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

    // Generate code if not provided
    let finalCode = code;
    if (!finalCode) {
      const count = await prisma.serviceArea.count({
        where: { centreId },
      });
      finalCode = `${serviceCentre.code}-SA${String(count + 1).padStart(3, '0')}`;
    } else {
      // Check if code is unique
      const existingArea = await prisma.serviceArea.findUnique({
        where: { code: finalCode },
      });
      if (existingArea) {
        return NextResponse.json(
          { error: 'Service area code must be unique' },
          { status: 400 }
        );
      }
    }

    const serviceArea = await prisma.serviceArea.create({
      data: {
        name,
        code: finalCode,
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

    return NextResponse.json(serviceArea, { status: 201 });
  } catch (error) {
    console.error('Error creating service area:', error);
    return NextResponse.json(
      { error: 'Failed to create service area' },
      { status: 500 }
    );
  }
}
