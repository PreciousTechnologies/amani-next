import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendPasswordResetEmail } from '@/lib/email';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ success: false, message: 'Email is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, name: true } });

    // Respond with success regardless to avoid user enumeration
    if (!user) {
      return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent' });
    }

    // Invalidate old tokens
  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  await prisma.passwordResetToken.create({
      data: { userId: user.id, token, expiresAt },
    });

    // Build reset URL
    const origin = process.env.NEXT_PUBLIC_APP_URL || request.headers.get('origin') || 'http://localhost:3000';
    const resetUrl = `${origin}/auth/reset-password?token=${encodeURIComponent(token)}`;

    const mail = await sendPasswordResetEmail(user.email, resetUrl);
    if (!mail.success) {
      // Still return 201 to avoid enumeration; log error server-side
      console.error('Email send failed: ' + (mail.error || 'unknown'));
      if (process.env.NODE_ENV !== 'production') {
        // In dev, include the token for convenience
        return NextResponse.json({ success: true, message: 'Reset link generated (dev)', devToken: token, devResetUrl: resetUrl }, { status: 201 });
      }
    }

    return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent' }, { status: 201 });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ success: false, message: 'Failed to process request' }, { status: 500 });
  }
}
