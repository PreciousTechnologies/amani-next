import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Derived zone weekly aggregation on-the-fly (optionally persisted later)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const where:any = {};
  if(start || end){
    where.reportDate = {};
    if(start) where.reportDate.gte = new Date(start);
    if(end) where.reportDate.lte = new Date(end);
  }
  const cellReports = await prisma.cellWeeklyReport.findMany({ where });
  const map: Record<string, any> = {};
  cellReports.forEach((r: any)=>{
    const zoneKey = r.zoneId+ '|' + r.reportDate.toISOString().slice(0,10);
    if(!map[zoneKey]){
      map[zoneKey] = { zoneId: r.zoneId, date: r.reportDate, men:0,women:0,youth:0,children:0, visitors:0,newBelievers:0,baptisms:0,classAttendance:0, evangelism:0, funerals:0, weddings:0, thanksgiving:0, followUps:0, cells:0 };
    }
    const z = map[zoneKey];
    z.men += r.men; z.women += r.women; z.youth += r.youth; z.children += r.children; z.visitors += r.visitors; z.newBelievers += r.newBelievers; z.baptisms += r.baptisms; z.classAttendance += r.classAttendance; z.evangelism += r.evangelism; z.funerals += r.funerals; z.weddings += r.weddings; z.thanksgiving += r.thanksgiving; z.followUps += r.followUps; z.cells += 1;
  });
  const list = Object.values(map);
  return NextResponse.json({ items: list, total: list.length });
}
