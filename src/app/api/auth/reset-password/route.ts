import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { email, otp, password } = await request.json();

    if (!email || !otp || !password || password.length < 6) {
      return NextResponse.json({ success: false, message: 'Email, OTP, and password are required. Password must be at least 6 characters.' }, { status: 400 });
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

    const hashed = await bcrypt.hash(password, 10);

    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { password: hashed } }),
  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  prisma.passwordResetToken.update({ where: { id: tokenRecord.id }, data: { usedAt: new Date() } })
    ]);

    return NextResponse.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ success: false, message: 'Failed to reset password' }, { status: 500 });
  }
}
