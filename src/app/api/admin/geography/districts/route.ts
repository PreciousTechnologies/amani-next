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

    const districts = await prisma.district.findMany({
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
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(districts);
  } catch (error) {
    console.error('Failed to fetch districts:', error);
    return NextResponse.json({ error: 'Failed to fetch districts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    // Generate code if not provided
    let districtCode = code;
    if (!districtCode) {
      districtCode = name.trim().toUpperCase().replace(/\s+/g, '_').substring(0, 10);
      // Ensure uniqueness
      let counter = 1;
      let originalCode = districtCode;
      while (await prisma.district.findUnique({ where: { code: districtCode } })) {
        districtCode = `${originalCode}_${counter}`;
        counter++;
      }
    } else {
      // Check if provided code is unique
      const existingDistrict = await prisma.district.findUnique({
        where: { code: districtCode },
      });
      if (existingDistrict) {
        return NextResponse.json({ error: 'District code must be unique' }, { status: 400 });
      }
    }

    // Check if district name already exists in this region
    const existingDistrict = await prisma.district.findFirst({
      where: {
        name: name.trim(),
        regionId,
      },
    });

    if (existingDistrict) {
      return NextResponse.json({ error: 'District with this name already exists in the selected region' }, { status: 400 });
    }

    const district = await prisma.district.create({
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

    return NextResponse.json(district, { status: 201 });
  } catch (error) {
    console.error('Failed to create district:', error);
    return NextResponse.json({ error: 'Failed to create district' }, { status: 500 });
  }
}
