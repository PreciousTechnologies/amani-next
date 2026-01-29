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

    const regions = await prisma.region.findMany({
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
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(regions);
  } catch (error) {
    console.error('Failed to fetch regions:', error);
    return NextResponse.json({ error: 'Failed to fetch regions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    // Generate code if not provided
    let regionCode = code;
    if (!regionCode) {
      regionCode = name.trim().toUpperCase().replace(/\s+/g, '_').substring(0, 10);
      // Ensure uniqueness
      let counter = 1;
      let originalCode = regionCode;
      while (await prisma.region.findUnique({ where: { code: regionCode } })) {
        regionCode = `${originalCode}_${counter}`;
        counter++;
      }
    } else {
      // Check if provided code is unique
      const existingRegion = await prisma.region.findUnique({
        where: { code: regionCode },
      });
      if (existingRegion) {
        return NextResponse.json({ error: 'Region code must be unique' }, { status: 400 });
      }
    }

    // Check if region name already exists in this country
    const existingRegion = await prisma.region.findFirst({
      where: {
        name: name.trim(),
        countryId,
      },
    });

    if (existingRegion) {
      return NextResponse.json({ error: 'Region with this name already exists in the selected country' }, { status: 400 });
    }

    const region = await prisma.region.create({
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

    return NextResponse.json(region, { status: 201 });
  } catch (error) {
    console.error('Failed to create region:', error);
    return NextResponse.json({ error: 'Failed to create region' }, { status: 500 });
  }
}
