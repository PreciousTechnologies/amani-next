import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Test database connection by querying the User table
    const userCount = await prisma.user.count();
    
    // Get some basic stats
    const stats = {
      users: userCount,
      events: await prisma.event.count(),
      harvests: await prisma.harvestRecord.count(),
      zones: await prisma.zone.count(),
      cells: await prisma.cell.count(),
    };
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json({
      success: false,
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
