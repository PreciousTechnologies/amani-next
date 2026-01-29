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

    const countries = await prisma.country.findMany({
      include: {
        _count: {
          select: {
            regions: true,
            users: true,
            serviceRegions: true,
            centres: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(countries);
  } catch (error) {
    console.error('Failed to fetch countries:', error);
    return NextResponse.json({ error: 'Failed to fetch countries' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, code } = await request.json();

    if (!name || !code) {
      return NextResponse.json({ error: 'Name and code are required' }, { status: 400 });
    }

    // Check if country code already exists
    const existingCountry = await prisma.country.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (existingCountry) {
      return NextResponse.json({ error: 'Country code already exists' }, { status: 400 });
    }

    const country = await prisma.country.create({
      data: {
        name,
        code: code.toUpperCase(),
      },
    });

    return NextResponse.json(country, { status: 201 });
  } catch (error) {
    console.error('Failed to create country:', error);
    return NextResponse.json({ error: 'Failed to create country' }, { status: 500 });
  }
}
