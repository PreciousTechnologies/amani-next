import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET /api/events - Get all events with optional filtering
async function ensurePosterColumn() {
  try {
    // Create column if it's missing
    await prisma.$executeRawUnsafe('ALTER TABLE "public"."Event" ADD COLUMN IF NOT EXISTS "posterUrl" TEXT');
  } catch (e) {
    // ignore if cannot alter
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const upcoming = searchParams.get('upcoming') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = {};
    if (type) where.type = type;
    if (upcoming) {
      where.eventDate = {
        gte: new Date()
      };
    }

    const runQuery = async () => Promise.all([
      prisma.event.findMany({
        where,
        skip,
        take: limit,
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          registrations: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          }
        },
        orderBy: {
          eventDate: 'asc'
        }
      }),
      prisma.event.count({ where })
    ]);

    let events, total;
    try {
      [events, total] = await runQuery();
    } catch (err: any) {
      if (err?.code === 'P2022') {
        await ensurePosterColumn();
        [events, total] = await runQuery();
      } else {
        throw err;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        events,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch events',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST /api/events - Create a new event
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
  const body = await request.json();
  const { name, description, eventDate, location, type, posterUrl, createdById } = body;

    // Validate required fields
    if (!name || !eventDate || !location || !type) {
      return NextResponse.json({
        success: false,
        message: 'Name, event date, location, and type are required'
      }, { status: 400 });
    }

    // Create event
    const createEvent = () => prisma.event.create({
      data: {
        name,
        description,
        eventDate: new Date(eventDate),
        location,
        type,
        posterUrl: posterUrl || undefined,
        createdById: createdById ? parseInt(createdById) : Number(session.user.id),
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true, role: true } }
      }
    });

    let event;
    try {
      event = await createEvent();
    } catch (err: any) {
      if (err?.code === 'P2022') {
        await ensurePosterColumn();
        event = await createEvent();
      } else {
        throw err;
      }
    }

    // Create event QR code for this event
    try {
      const { randomUUID, randomBytes } = await import('crypto');
      const uuid = randomUUID();
      const token = randomBytes(24).toString('hex');
      const payload = `event:${event.id}:${uuid}`;
      const farFuture = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10);
      // @ts-ignore - prisma types naming
      await prisma.qRCodeToken.create({
        data: {
          eventId: event.id,
          qrCode: payload,
          token,
          expiresAt: farFuture,
          type: 'EVENT',
        } as any,
      });
    } catch (e) {
      console.error('Failed to create event QR:', e);
    }

    return NextResponse.json({
      success: true,
      data: event,
      message: 'Event created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create event',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PUT /api/events - Update an existing event
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
  const body = await request.json();
  const { id, name, description, eventDate, location, type, posterUrl } = body;
    const eid = parseInt(id);
    if (!eid || !name || !eventDate || !location || !type) {
      return NextResponse.json({ success: false, message: 'Invalid input' }, { status: 400 });
    }

    const doUpdate = () => prisma.event.update({
      where: { id: eid },
      data: {
        name,
        description,
        eventDate: new Date(eventDate),
        location,
        type,
        posterUrl: posterUrl || undefined,
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true, role: true } },
        registrations: { include: { user: { select: { id: true, name: true, email: true } } } }
      }
    });

    let updated;
    try {
      updated = await doUpdate();
    } catch (err: any) {
      if (err?.code === 'P2022') {
        await ensurePosterColumn();
        updated = await doUpdate();
      } else {
        throw err;
      }
    }

    return NextResponse.json({ success: true, data: updated, message: 'Event updated' });
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json({ success: false, message: 'Failed to update event' }, { status: 500 });
  }
}

// DELETE /api/events?id=123 - Delete an event
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id') || '');
    if (!id) return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });

    // Clean related records (registrations, QR tokens)
    await prisma.eventRegistration.deleteMany({ where: { eventId: id } });
    // @ts-ignore - prisma naming for QRCodeToken
    await prisma.qRCodeToken.deleteMany({ where: { eventId: id } });
    await prisma.event.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete event' }, { status: 500 });
  }
}
