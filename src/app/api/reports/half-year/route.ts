import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest){
  const { searchParams } = new URL(req.url);
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const where:any = {};
  if(start || end){
    where.periodStart = {};
    if(start) where.periodStart.gte = new Date(start);
    if(end) where.periodStart.lte = new Date(end);
  }
  const items = await prisma.halfYearDevelopmentReport.findMany({ where, orderBy:{ createdAt:'desc' } });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest){
  const body = await req.json();
  // Expect body { periodLabel, periodStart, periodEnd }
  const start = new Date(body.periodStart);
  const end = new Date(body.periodEnd);
  const cells = await prisma.cellWeeklyReport.findMany({ where:{ reportDate:{ gte:start, lte:end } }});
  type C = typeof cells[number];
  const totalAttendance = cells.reduce((s:number,r:C)=> s + r.men + r.women + r.youth + r.children,0);
  const totalSalvations = cells.reduce((s:number,r:C)=> s + r.newBelievers,0);
  const totalBaptisms = cells.reduce((s:number,r:C)=> s + r.baptisms,0);
  const totalVisitors = cells.reduce((s:number,r:C)=> s + r.visitors,0);
  const totalClassAttendance = cells.reduce((s:number,r:C)=> s + r.classAttendance,0);
  const zones = new Set(cells.map((r:C)=>r.zoneId));
  const activeCells = new Set(cells.map((r:C)=>r.cellId));
  let growthRate = 0; // simple growth between first and last week total attendance
  const weeks = Array.from(new Set(cells.map((r:C)=> r.reportDate.toISOString().slice(0,10)))).sort();
  if(weeks.length>=2){
  const firstWeekTotal = cells.filter((r:C)=> r.reportDate.toISOString().slice(0,10)===weeks[0]).reduce((s:number,r:C)=> s + r.men + r.women + r.youth + r.children,0);
  const lastWeekTotal = cells.filter((r:C)=> r.reportDate.toISOString().slice(0,10)===weeks[weeks.length-1]).reduce((s:number,r:C)=> s + r.men + r.women + r.youth + r.children,0);
    if(firstWeekTotal>0) growthRate = ((lastWeekTotal-firstWeekTotal)/firstWeekTotal)*100;
  }
  const record = await prisma.halfYearDevelopmentReport.create({ data:{ periodLabel: body.periodLabel, periodStart:start, periodEnd:end, totalAttendance, totalSalvations, totalBaptisms, totalVisitors, totalClassAttendance, activeZones: zones.size, activeCells: activeCells.size, growthRate } });
  return NextResponse.json(record, { status:201 });
}
