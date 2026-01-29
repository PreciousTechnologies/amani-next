import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const serviceCentres = await prisma.serviceCentre.findMany({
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
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(serviceCentres);
  } catch (error) {
    console.error('Error fetching service centres:', error);
    return NextResponse.json(
      { error: 'Failed to fetch service centres' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, serviceRegionId } = body;

    if (!name || !serviceRegionId) {
      return NextResponse.json(
        { error: 'Name and service region ID are required' },
        { status: 400 }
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

    // Generate code if not provided
    let finalCode = code;
    if (!finalCode) {
      const count = await prisma.serviceCentre.count({
        where: { serviceRegionId },
      });
      finalCode = `${serviceRegion.code}-SC${String(count + 1).padStart(3, '0')}`;
    } else {
      // Check if code is unique
      const existingCentre = await prisma.serviceCentre.findUnique({
        where: { code: finalCode },
      });
      if (existingCentre) {
        return NextResponse.json(
          { error: 'Service centre code must be unique' },
          { status: 400 }
        );
      }
    }

    const serviceCentre = await prisma.serviceCentre.create({
      data: {
        name,
        code: finalCode,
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

    return NextResponse.json(serviceCentre, { status: 201 });
  } catch (error) {
    console.error('Error creating service centre:', error);
    return NextResponse.json(
      { error: 'Failed to create service centre' },
      { status: 500 }
    );
  }
}
