import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      firstName,
      middleName,
      sirName,
      age,
      gender,
      email,
      password,
      phone,
    } = body;

    if (!firstName || !sirName || !email || !password) {
      return NextResponse.json({
        success: false,
        message: 'First name, surname, email, and password are required',
      }, { status: 400 });
    }

    // Basic password policy
    if (typeof password !== 'string' || password.length < 6) {
      return NextResponse.json({ success: false, message: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Email already registered' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const name = [firstName, middleName, sirName].filter(Boolean).join(' ');

    const genderValue = ['MALE','FEMALE','OTHER'].includes(gender) ? gender : undefined;

    const created = await prisma.user.create({
      data: {
        name,
        firstName,
        middleName,
        sirName,
        age: typeof age === 'number' ? age : undefined,
        gender: genderValue as any,
        email,
        password: hashedPassword,
        phone,
        role: 'MEMBER',
      } as any,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      }
    });

    // Create membership QR code for the new user
    try {
      const uuid = (await import('crypto')).randomUUID();
      const qrPayload = `member:${created.id}:${uuid}`;
      const token = (await import('crypto')).randomBytes(24).toString('hex');
      const farFuture = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10); // ~10 years
      // @ts-ignore - prisma types will include qrCodeToken
      await prisma.qRCodeToken.create({
        data: {
          userId: created.id,
          qrCode: qrPayload,
          token,
          expiresAt: farFuture,
          type: 'MEMBERSHIP',
        } as any,
      });
    } catch (e) {
      console.error('Failed to create membership QR:', e);
    }

    return NextResponse.json({ success: true, data: created, message: 'Account created' }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ success: false, message: 'Failed to register', error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
