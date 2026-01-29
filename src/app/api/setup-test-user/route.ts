import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'emax750@gmail.com' },
      select: { id: true, email: true, name: true }
    });

    if (existingUser) {
      return NextResponse.json({
        success: true,
        message: 'User exists',
        user: existingUser
      });
    }

    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10);

    const newUser = await prisma.user.create({
      data: {
        email: 'emax750@gmail.com',
        name: 'Test User',
        password: hashedPassword,
        firstName: 'Test',
        sirName: 'User'
      },
      select: { id: true, email: true, name: true }
    });

    return NextResponse.json({
      success: true,
      message: 'Test user created',
      user: newUser
    });

  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
