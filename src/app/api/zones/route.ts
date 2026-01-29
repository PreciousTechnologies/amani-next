import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/zones - Get all zones
export async function GET(request: NextRequest) {
  try {
    const zones = await prisma.zone.findMany({
      include: {
        leader: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            users: true,
            cells: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json({
      success: true,
      data: zones
    });
  } catch (error) {
    console.error('Error fetching zones:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch zones',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST /api/zones - Create a new zone
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, leaderId } = body;

    if (!name) {
      return NextResponse.json({
        success: false,
        message: 'Zone name is required'
      }, { status: 400 });
    }

    const zone = await prisma.zone.create({
      data: {
        name,
        leaderId: leaderId ? parseInt(leaderId) : undefined,
      },
      include: {
        leader: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: zone,
      message: 'Zone created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating zone:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create zone',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
