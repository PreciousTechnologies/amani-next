import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// GET /api/users - Get all users with optional filtering
export async function GET(request: NextRequest) {
  try {
    // Get the current session for permission checking
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = (page - 1) * limit;

    const where: any = {};
    if (role && role !== 'All') where.role = role;

  const users = await prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
    phone: true,
    profileImage: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        name: 'asc'
      }
    });

    const total = await prisma.user.count({ where });

    return NextResponse.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch users',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PUT /api/users - Update user role (admin only)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can update user roles
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { userId, role } = await request.json();

    if (!userId || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['ADMIN', 'LEADER', 'MEMBER'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update user role',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST /api/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins and leaders can create new users
    if (session.user.role !== 'ADMIN' && session.user.role !== 'LEADER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

  const body = await request.json();
  const { name, email, password, role = 'MEMBER', firstName, middleName, sirName, age, gender, phone } = body;

    // Validate required fields
  if ((!name && !firstName && !sirName) || !email || !password) {
      return NextResponse.json({
        success: false,
    message: 'Name (or first and surname), email, and password are required'
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({
        success: false,
        message: 'User with this email already exists'
      }, { status: 409 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const displayName = name || `${firstName || ''}${middleName ? ' '+middleName : ''}${sirName ? ' '+sirName : ''}`.trim();
    const user = await prisma.user.create({
      data: {
    name: displayName,
    firstName: firstName || null,
    middleName: middleName || null,
    sirName: sirName || null,
    age: typeof age === 'number' ? age : (age ? parseInt(String(age)) : null),
    gender: gender || null,
        email,
        password: hashedPassword,
    role: role as any,
    phone: phone || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
    phone: true,
    firstName: true,
    middleName: true,
    sirName: true,
    age: true,
    gender: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: user,
      message: 'User created successfully'
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create user',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PATCH /api/users - Edit a user's details (admin only)
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json();
  const { userId, name, email, phone, password, firstName, middleName, sirName, age, gender } = body || {};
    if (!userId) return NextResponse.json({ success: false, message: 'Missing userId' }, { status: 400 });

    const data: any = {};
  if (typeof name === 'string') data.name = name;
  if (typeof firstName === 'string' || firstName === null) data.firstName = firstName ?? null;
  if (typeof middleName === 'string' || middleName === null) data.middleName = middleName ?? null;
  if (typeof sirName === 'string' || sirName === null) data.sirName = sirName ?? null;
  if (typeof age === 'number') data.age = age;
  if (typeof gender === 'string' || gender === null) data.gender = gender ?? null;
    if (typeof email === 'string') data.email = email;
    if (typeof phone === 'string' || phone === null) data.phone = phone;
    if (typeof password === 'string' && password.trim().length >= 6) {
      data.password = await bcrypt.hash(password, 10);
    }
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ success: false, message: 'No fields to update' }, { status: 400 });
    }

    // If no explicit full name provided but name parts changed, recompute display name
    if (!('name' in data) && ('firstName' in data || 'middleName' in data || 'sirName' in data)) {
  const existing = await prisma.user.findUnique({ where: { id: String(userId) }, select: { firstName: true, middleName: true, sirName: true } });
      const fn = (data.firstName !== undefined ? data.firstName : existing?.firstName) || '';
      const mn = (data.middleName !== undefined ? data.middleName : existing?.middleName) || '';
      const sn = (data.sirName !== undefined ? data.sirName : existing?.sirName) || '';
      const recomputed = `${fn}${mn ? ' '+mn : ''}${sn ? ' '+sn : ''}`.trim();
      if (recomputed) data.name = recomputed;
    }

    const updated = await prisma.user.update({
      where: { id: String(userId) },
      data,
      select: { id: true, name: true, email: true, role: true, phone: true, firstName: true, middleName: true, sirName: true, age: true, gender: true, createdAt: true, updatedAt: true },
    });

    return NextResponse.json({ success: true, data: updated, message: 'User updated' });
  } catch (error: any) {
    console.error('Error editing user:', error);
    const msg = error?.code === 'P2002' ? 'Email already in use' : 'Failed to edit user';
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

// DELETE /api/users - Delete a user (admin only)
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await request.json();
  const userId = String(body?.userId);
    const force = Boolean(body?.force);
    if (!userId) return NextResponse.json({ success: false, message: 'Missing userId' }, { status: 400 });

    try {
      await prisma.user.delete({ where: { id: userId } });
    } catch (e: any) {
      if (e?.code === 'P2003') {
        // Foreign key constraint failed; optionally cascade delete related records if force=true
        if (!force) {
          return NextResponse.json({ success: false, message: 'Cannot delete user with related records. Re-try with force=true to cascade delete dependent records.' }, { status: 409 });
        }

        // Best-effort cascade within a transaction
        await prisma.$transaction(async (tx) => {
          // Remove dependent rows and nullify optional relations
          await tx.passwordResetToken.deleteMany({ where: { userId } });
          // QRCodeToken model maps to qRCodeToken in client
          await tx.qRCodeToken.deleteMany({ where: { userId } });
          await tx.eventRegistration.deleteMany({ where: { userId } });
          await tx.harvestRecord.updateMany({ where: { followUpId: userId }, data: { followUpId: null } });
          await tx.harvestRecord.deleteMany({ where: { harvesterId: userId } });
          await tx.cell.updateMany({ where: { leaderId: userId }, data: { leaderId: null } });
          await tx.zone.updateMany({ where: { leaderId: userId }, data: { leaderId: null } });
          await tx.event.updateMany({ where: { createdById: userId }, data: { createdById: null } });
          await tx.user.update({ where: { id: userId }, data: { zoneId: null } });
          await tx.user.delete({ where: { id: userId } });
        });
      } else {
        throw e;
      }
    }

    return NextResponse.json({ success: true, message: 'User deleted' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete user' }, { status: 500 });
  }
}
