import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Test if the new models are available
    const testCountry = await prisma.country.findMany({ take: 1 });
    const testRegion = await prisma.region.findMany({ take: 1 });
    const testUser = await prisma.user.findMany({ take: 1 });

    return NextResponse.json({
      success: true,
      models: {
        country: testCountry.length,
        region: testRegion.length,
        user: testUser.length,
      }
    });
  } catch (error) {
    console.error('Prisma test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      availableModels: Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_'))
    }, { status: 500 });
  }
}
