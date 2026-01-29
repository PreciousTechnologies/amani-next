import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// CRUD for CellWeeklyReport
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const zoneId = searchParams.get('zoneId');
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const take = parseInt(searchParams.get('take') || '50');
  const skip = parseInt(searchParams.get('skip') || '0');

  const where:any = {};
  if (zoneId) where.zoneId = parseInt(zoneId);
  if (start || end) {
    where.reportDate = {};
    if (start) where.reportDate.gte = new Date(start);
    if (end) where.reportDate.lte = new Date(end);
  }

  const [items, total] = await Promise.all([
    prisma.cellWeeklyReport.findMany({ where, take, skip, orderBy:{ reportDate:'desc'}, include:{ cell:true, zone:true, submittedBy:true } }),
    prisma.cellWeeklyReport.count({ where })
  ]);

  return NextResponse.json({ items, total });
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  // Expect data: { cellId, zoneId, reportDate, men,women,youth,children, visitors, newBelievers, baptisms, classAttendance, evangelism, funerals, weddings, thanksgiving, followUps, activities, prayerRequests, testimonies, submittedById }
  const report = await prisma.cellWeeklyReport.create({ data });
  return NextResponse.json(report, { status:201 });
}

export async function PUT(req: NextRequest) {
  const data = await req.json();
  if(!data.id) return NextResponse.json({ error:'id required' }, { status:400 });
  const { id, ...rest } = data;
  const report = await prisma.cellWeeklyReport.update({ where:{ id }, data: rest });
  return NextResponse.json(report);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if(!id) return NextResponse.json({ error:'id required' }, { status:400 });
  await prisma.cellWeeklyReport.delete({ where:{ id: parseInt(id) } });
  return NextResponse.json({ success:true });
}
