import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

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

// POST /api/members - Register new member
export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const {
			name,
			firstName,
			middleName,
			sirName,
			email,
			phone,
			gender,
			age,
			birthDate,
			birthPlace,
			residence,
			street,
			houseNumber,
			houseDescription,
			houseStatus,
			postalAddress,
			marriageStatus,
			educationLevel,
			jobStatus,
			churchPosition,
			attendedClasses,
			classLevel,
			believerId,
			registrationNumber,
			registrationDate,
			countryId,
			regionId,
			districtId,
			serviceRegionId,
			centreId,
			areaId,
			zoneId,
			cellId,
		} = body;

		// Validate required fields
		if (!name || !firstName || !sirName || !email || !phone) {
			return NextResponse.json(
				{ error: 'Name, first name, sir name, email, and phone are required' },
				{ status: 400 }
			);
		}

		// Check if email already exists
		const existingUser = await prisma.user.findUnique({
			where: { email },
		});

		if (existingUser) {
			return NextResponse.json(
				{ error: 'Email already exists' },
				{ status: 400 }
			);
		}

		// Check if believerId already exists (if provided)
		if (believerId) {
			const existingBeliever = await prisma.user.findUnique({
				where: { believerId },
			});

			if (existingBeliever) {
				return NextResponse.json(
					{ error: 'Believer ID already exists' },
					{ status: 400 }
				);
			}
		}

		// Check if registrationNumber already exists (if provided)
		if (registrationNumber) {
			const existingRegistration = await prisma.user.findUnique({
				where: { registrationNumber },
			});

			if (existingRegistration) {
				return NextResponse.json(
					{ error: 'Registration number already exists' },
					{ status: 400 }
				);
			}
		}

		// Generate a temporary password (user can reset later)
		const tempPassword = Math.random().toString(36).slice(-12);
		const hashedPassword = await bcrypt.hash(tempPassword, 12);

		// Generate registration number if not provided
		let finalRegistrationNumber = registrationNumber;
		if (!finalRegistrationNumber) {
			const count = await prisma.user.count();
			finalRegistrationNumber = `REG${String(count + 1).padStart(6, '0')}`;
		}

		// Create the user
		const user = await prisma.user.create({
			data: {
				name,
				firstName,
				middleName,
				sirName,
				email,
				password: hashedPassword,
				phone,
				gender,
				age,
				birthDate,
				birthPlace,
				residence,
				street,
				houseNumber,
				houseDescription,
				houseStatus,
				postalAddress,
				marriageStatus,
				educationLevel,
				jobStatus,
				churchPosition,
				attendedClasses,
				classLevel,
				believerId,
				registrationNumber: finalRegistrationNumber,
				registrationDate,
				countryId,
				regionId,
				districtId,
				serviceRegionId,
				centreId,
				areaId,
				zoneId,
				cellId,
				role: 'MEMBER',
			},
			select: {
				id: true,
				name: true,
				email: true,
				phone: true,
				registrationNumber: true,
				createdAt: true,
			},
		});

		// TODO: Send welcome email with temporary password and instructions to reset

		return NextResponse.json({
			message: 'Member registered successfully',
			user,
			tempPassword, // In production, this should be sent via email instead
		}, { status: 201 });

	} catch (error) {
		console.error('Error registering member:', error);
		return NextResponse.json(
			{ error: 'Failed to register member' },
			{ status: 500 }
		);
	}
}
