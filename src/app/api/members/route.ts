import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/members - List all users (for admin user management)
export async function GET(request: NextRequest) {
	try {
		const session = await getServerSession(authOptions);
		if (!session || session.user.role !== 'ADMIN') {
			return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
		}
		const users = await prisma.user.findMany({
			select: {
				id: true,
				name: true,
				email: true,
				role: true,
				createdAt: true,
				phone: true,
			},
			orderBy: { name: 'asc' },
		});
		return NextResponse.json({ success: true, data: users });
	} catch (error) {
		console.error('Error fetching members:', error);
		return NextResponse.json({ success: false, message: 'Failed to fetch members' }, { status: 500 });
	}
}
