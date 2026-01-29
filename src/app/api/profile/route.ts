import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/profile - Get current user's profile
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Fetch user data from database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        zone: {
          select: {
            name: true
          }
        },
        eventRegistrations: {
          where: {
            attended: true
          }
        },
        harvests: true,
        createdEvents: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Calculate attendance statistics
    const totalAttendance = user.eventRegistrations.length;
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);
    
    const thisMonthAttendance = user.eventRegistrations.filter(reg => 
      new Date(reg.createdAt) >= thisMonthStart
    ).length;

    const attendancePercentage = totalAttendance > 0 ? Math.round((thisMonthAttendance / Math.max(1, totalAttendance)) * 100) : 0;

    const profile = {
      id: user.id.toString(),
      name: user.name,
      firstName: user.firstName,
      middleName: user.middleName,
      sirName: user.sirName,
      age: user.age,
      gender: user.gender,
      email: user.email,
      phone: user.phone,
      profileImage: user.profileImage,
      role: user.role,
      zone: user.zone?.name || null,
      zoneId: user.zoneId,
      joinDate: user.createdAt.toISOString().split('T')[0],
      status: 'active', // Default status
      attendance: {
        total: totalAttendance,
        thisMonth: thisMonthAttendance,
        percentage: attendancePercentage
      },
      contributions: {
        events: user.createdEvents.length,
        services: totalAttendance,
        outreach: user.harvests.length
      }
    };

    return NextResponse.json({
      success: true,
      data: profile
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/profile - Update current user's profile
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.name && !body.firstName) {
      return NextResponse.json(
        { success: false, error: 'Name or first name is required' },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: any = {};
    
    if (body.name) updateData.name = body.name;
    if (body.firstName !== undefined) updateData.firstName = body.firstName;
    if (body.middleName !== undefined) updateData.middleName = body.middleName;
    if (body.sirName !== undefined) updateData.sirName = body.sirName;
    if (body.age !== undefined) updateData.age = body.age ? parseInt(body.age.toString()) : null;
    if (body.gender !== undefined) updateData.gender = body.gender;
    if (body.phone !== undefined) updateData.phone = body.phone;

    // Update user in database
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      include: {
        zone: {
          select: {
            name: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updatedUser.id.toString(),
        name: updatedUser.name,
        firstName: updatedUser.firstName,
        middleName: updatedUser.middleName,
        sirName: updatedUser.sirName,
        age: updatedUser.age,
        gender: updatedUser.gender,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        zone: updatedUser.zone?.name || null,
        zoneId: updatedUser.zoneId
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
