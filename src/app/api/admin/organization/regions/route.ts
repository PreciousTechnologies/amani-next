import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const serviceRegions = await prisma.serviceRegion.findMany({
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
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(serviceRegions);
  } catch (error) {
    console.error('Failed to fetch service regions:', error);
    return NextResponse.json({ error: 'Failed to fetch service regions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    // Generate code if not provided
    const code = name.trim().toUpperCase().replace(/\s+/g, '_').substring(0, 10);
    // Ensure uniqueness
    let counter = 1;
    let regionCode = code;
    while (await prisma.serviceRegion.findUnique({ where: { code: regionCode } })) {
      regionCode = `${code}_${counter}`;
      counter++;
    }

    // Check if service region name already exists in this district
    const existingRegion = await prisma.serviceRegion.findFirst({
      where: {
        name: name.trim(),
        districtId,
      },
    });

    if (existingRegion) {
      return NextResponse.json({ error: 'Service region with this name already exists in the selected district' }, { status: 400 });
    }

    const serviceRegion = await prisma.serviceRegion.create({
      data: {
        name: name.trim(),
        code: regionCode,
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

    return NextResponse.json(serviceRegion, { status: 201 });
  } catch (error) {
    console.error('Failed to create service region:', error);
    return NextResponse.json({ error: 'Failed to create service region' }, { status: 500 });
  }
}
