import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendPasswordResetOTP } from '@/lib/email';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ success: false, message: 'Email is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, name: true } });
    console.log('👤 User lookup result:', { email, found: !!user, userId: user?.id });

    // Respond with success regardless to avoid user enumeration
    if (!user) {
      console.log('❌ User not found, returning generic message');
      return NextResponse.json({ success: true, message: 'If that email exists, an OTP has been sent' });
    }

    // Invalidate old tokens
  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 10); // 10 minutes

  // @ts-ignore - Prisma Client will include passwordResetToken model after migration
  await prisma.passwordResetToken.create({
      data: { userId: user.id, token: otp, expiresAt },
    });

    const mail = await sendPasswordResetOTP(user.email, otp);
    console.log('📧 Email result:', { success: mail.success, error: 'error' in mail ? mail.error : 'none' });
    console.log('🌍 Environment check:', { NODE_ENV: process.env.NODE_ENV, isDev: process.env.NODE_ENV !== 'production' });

    if (!mail.success) {
      // Still return 201 to avoid enumeration; log error server-side
      console.error('Email send failed:', mail.error);
      console.error('Full SMTP config check:', {
        SMTP_HOST: process.env.SMTP_HOST,
        SMTP_PORT: process.env.SMTP_PORT,
        SMTP_USER: process.env.SMTP_USER ? 'set' : 'not set',
        SMTP_PASS: process.env.SMTP_PASS ? 'set' : 'not set',
        MAIL_FROM: process.env.MAIL_FROM
      });
    } else {
      console.log('Email sent successfully to:', user.email);
    }

    return NextResponse.json({ success: true, message: 'If that email exists, an OTP has been sent' }, { status: 201 });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ success: false, message: 'Failed to process request' }, { status: 500 });
  }
}
