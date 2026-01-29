import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({ success: false, message: 'Email and OTP are required' }, { status: 400 });
    }

    // Find user by email
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!user) {
      return NextResponse.json({ success: false, message: 'Invalid email or OTP' }, { status: 400 });
    }

    // Find valid OTP token
  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  const tokenRecord = await prisma.passwordResetToken.findFirst({
      where: {
        userId: user.id,
        token: otp,
        usedAt: null,
        expiresAt: { gt: new Date() }
      }
    });

    if (!tokenRecord) {
      return NextResponse.json({ success: false, message: 'Invalid or expired OTP' }, { status: 400 });
    }

    // Mark token as used
  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  await prisma.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { usedAt: new Date() }
    });

    return NextResponse.json({
      success: true,
      message: 'OTP verified successfully',
      userId: user.id
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json({ success: false, message: 'Failed to verify OTP' }, { status: 500 });
  }
}
