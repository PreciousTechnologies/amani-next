import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();

    if (!token || !password || password.length < 6) {
      return NextResponse.json({ success: false, message: 'Invalid token or password' }, { status: 400 });
    }

  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json({ success: false, message: 'Token is invalid or expired' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);

    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { password: hashed } }),
  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  prisma.passwordResetToken.update({ where: { token }, data: { usedAt: new Date() } })
    ]);

    return NextResponse.json({ success: true, message: 'Password updated' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ success: false, message: 'Failed to reset password' }, { status: 500 });
  }
}
