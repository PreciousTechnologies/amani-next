'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
import {
  DocumentTextIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  ChartBarIcon,
  UserGroupIcon,
  HeartIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PrinterIcon,
  ShareIcon,
  ChevronRightIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  PlusIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  PencilIcon,
  TrashIcon,
  BellIcon,
  ChartPieIcon,
  UsersIcon,
  HomeIcon,
  BuildingOfficeIcon,
  PresentationChartLineIcon,
} from '@heroicons/react/24/outline';

// Enhanced Types for RMS (Report Management System)
// ================= Core Domain Types (client mirror of backend schema) =================
interface CellReport {
  id: string;
  cellName: string;
  cellLeader: string;
  zone: string;
  week: string;
  attendance: {
    men: number;
    women: number;
    youth: number;
    children: number;
    total?: number;
  };
  newBelievers: number;
  visitors?: number;
  baptisms?: number; // maji mengi
  classAttendance?: number; // discipleship / class completion count
  evangelism?: number; // evangelism activities count
  funerals?: number;
  weddings?: number;
  thanksgiving?: number;
  followUps: number;
  prayerRequests: string[];
  testimonies: string[];
  activities: string;
  submittedAt: string;
  status: 'draft' | 'submitted' | 'reviewed' | 'approved';
  submittedBy: string;
}

interface ZoneReport {
  id: string;
  zoneName: string;
  zoneLeader: string;
  period: string;
  cellReports: string[]; // Cell report IDs
  totalAttendance: number;
  totalSalvations: number;
  totalBaptisms: number;
  totalVisitors?: number;
  classAttendance?: number;
  visitors: number;
  activities: string;
  challenges: string;
  achievements: string;
  status: 'draft' | 'submitted' | 'approved';
  submittedAt: string;
}

interface HalfYearReport {
  id: string;
  title: string;
  period: string;
  zones: string[]; // Zone IDs
  summary: {
    totalAttendance: number;
    totalSalvations: number;
    totalBaptisms: number;
    growthRate: number;
    activeZones: number;
    activeCells: number;
  totalVisitors?: number;
  totalClassAttendance?: number;
  };
  financialHighlights: {
    income: number;
    expenses: number;
    projects: string[];
  };
  leadershipUpdates: string;
  achievements: string[];
  challenges: string[];
  futureGoals: string[];
  status: 'draft' | 'completed' | 'published';
  createdAt: string;
}

interface ReportMetric {
  id: string;
  title: string;
  value: string | number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: any;
  color: string;
}

export default function ReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Enhanced State Management for RMS
  const [activeTab, setActiveTab] = useState<'overview' | 'cell-reports' | 'zone-reports' | 'half-year' | 'analytics'>('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('current-week');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedZone, setSelectedZone] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  // RMS Form States
  interface CellReportFormState { cellName:string; zone?:string; date?:string; attendance:{men:number; women:number; youth:number; children:number}; newBelievers:number; visitors?:number; baptisms?:number; classAttendance?:number; evangelism?:number; funerals?:number; weddings?:number; thanksgiving?:number; followUps:number; prayerRequests:string[]; testimonies:string[]; activities:string; }
  const [cellReportForm, setCellReportForm] = useState<CellReportFormState>({
    cellName: '',
    zone: '',
    date: '',
    attendance: { men: 0, women: 0, youth: 0, children: 0 },
    newBelievers: 0,
    visitors: 0,
    baptisms: 0,
    classAttendance: 0,
    evangelism: 0,
    funerals: 0,
    weddings: 0,
    thanksgiving: 0,
    followUps: 0,
    prayerRequests: [''],
    testimonies: [''],
    activities: ''
  });

  // Enhanced Role-based permissions for RMS
  const userRole = session?.user?.role || 'MEMBER';
  const isAdmin = userRole === 'ADMIN';
  const isZoneLeader = userRole === 'ZONE_LEADER';
  const isCellLeader = userRole === 'CELL_LEADER';
  const canCreateCellReports = isCellLeader || isZoneLeader || isAdmin;
  const canCreateZoneReports = isZoneLeader || isAdmin;
  const canCreateHalfYearReports = isAdmin;
  const canViewAllReports = isAdmin;
  const canApproveReports = isZoneLeader || isAdmin;

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  // (Moved early returns to after all hooks to keep hook order stable)

  // Mock Data for RMS Demo
  // Dynamic state containers (would be fetched from API in production)
  const [cellReports, setCellReports] = useState<CellReport[]>([]);
  const [zones, setZones] = useState<{ id:number; name:string }[]>([]);
  const [cells, setCells] = useState<{ id:number; name:string; zoneId:number }[]>([]);
  // removed unused zoneReports state (aggregation derived); keeping position placeholder to preserve hook order
  const [_unusedZoneReports] = useState<ZoneReport[]>([]);
  const [halfYearReports, setHalfYearReports] = useState<HalfYearReport[]>([]);
  const [selectedCellIds, setSelectedCellIds] = useState<string[]>([]);
  const [cellPage, setCellPage] = useState(1);
  const [cellPageSize, setCellPageSize] = useState(5);
  const [cellSort, setCellSort] = useState<'week' | 'cellName' | 'attendance' | 'status'>('week');
  const [cellSortDir, setCellSortDir] = useState<'asc' | 'desc'>('desc');
  const [cellStatus, setCellStatus] = useState<'all' | CellReport['status']>('all');
  const [cellZoneFilter, setCellZoneFilter] = useState('all');
  const [editingCell, setEditingCell] = useState<CellReport | null>(null);
  // Zone & Half-Year UI state
  const [zoneSearch, setZoneSearch] = useState('');
  const [zoneWeekFilter, setZoneWeekFilter] = useState('all');
  const [zoneSort, setZoneSort] = useState<'zone'|'week'|'attendance'|'salvations'>('attendance');
  const [zoneSortDir, setZoneSortDir] = useState<'asc'|'desc'>('desc');
  const [zonePage, setZonePage] = useState(1);
  const [zonePageSize, setZonePageSize] = useState(5);
  const [halfYearGenerating, setHalfYearGenerating] = useState(false);
  const [halfYearRange, setHalfYearRange] = useState<{start:string; end:string}>({start:'', end:''});

  // Initialize mock data once
  useEffect(()=>{
    // fetch zones, cells, existing cell weekly reports, and half-year list from API
    const load = async () => {
      try {
        const [zonesRes, cellsRes, cellsRepRes, halfYearRes] = await Promise.all([
          fetch('/api/zones'),
          fetch('/api/cells'),
          fetch('/api/reports/cells?take=500'),
          fetch('/api/reports/half-year'),
        ]);
        const zonesJson = await zonesRes.json();
        const cellsJson = await cellsRes.json();
        const cellsRepJson = await cellsRepRes.json();
        const halfYearJson = await halfYearRes.json();

        if (zonesJson?.data) setZones(zonesJson.data.map((z:any)=>({ id:z.id, name:z.name })));
        if (cellsJson?.data) setCells(cellsJson.data.map((c:any)=>({ id:c.id, name:c.name, zoneId:c.zoneId })));

        const mapped: CellReport[] = (cellsRepJson.items||[]).map((r:any)=>({
          id: String(r.id),
          cellName: r.cell?.name || 'Cell',
          cellLeader: r.cell?.leader?.name || 'Leader',
          zone: r.zone?.name || 'Zone',
          week: r.reportDate.slice(0,10),
          attendance:{ men:r.men, women:r.women, youth:r.youth, children:r.children, total: r.men+r.women+r.youth+r.children },
          newBelievers: r.newBelievers,
          visitors: r.visitors,
          baptisms: r.baptisms,
          classAttendance: r.classAttendance,
          evangelism: r.evangelism,
          funerals: r.funerals,
          weddings: r.weddings,
          thanksgiving: r.thanksgiving,
          followUps: r.followUps,
          prayerRequests: r.prayerRequests||[],
          testimonies: r.testimonies||[],
          activities: r.activities||'',
          submittedAt: r.submittedAt || r.createdAt,
          status: (r.status||'DRAFT').toLowerCase() as any,
          submittedBy: r.submittedBy?.email || 'unknown'
        }));
        setCellReports(mapped);

        if (Array.isArray(halfYearJson.items)) {
          const hyr = (halfYearJson.items as any[]).map((r:any)=>({
            id: String(r.id),
            title: r.periodLabel || 'Development Report',
            period: `${new Date(r.periodStart).toISOString().slice(0,10)} to ${new Date(r.periodEnd).toISOString().slice(0,10)}`,
            zones: [],
            summary: { totalAttendance:r.totalAttendance, totalSalvations:r.totalSalvations, totalBaptisms:r.totalBaptisms, growthRate:r.growthRate, activeZones:r.activeZones, activeCells:r.activeCells, totalVisitors:r.totalVisitors, totalClassAttendance:r.totalClassAttendance },
            financialHighlights:{ income:r.financialIncome, expenses:r.financialExpenses, projects:r.projects||[] },
            leadershipUpdates: r.leadershipNotes||'',
            achievements: r.achievements||[],
            challenges: r.challenges||[],
            futureGoals: r.futureGoals||[],
            status: (r.status||'DRAFT').toLowerCase(),
            createdAt: r.createdAt,
          } as HalfYearReport));
          setHalfYearReports(hyr);
        }
      } catch(e){ console.error(e); }
    };
    load();
  },[]);

  // Derive zones list
  const allZones = useMemo(()=>['all', ...Array.from(new Set(cellReports.map(r=>r.zone))).sort()], [cellReports]);

  // Dynamic metrics derived from state
  const dashboardMetrics: ReportMetric[] = useMemo(()=>{
    const totalAttendance = cellReports.reduce((sum,r)=>sum + (r.attendance.total || Object.values(r.attendance).filter(v=>typeof v==='number').reduce((s:any,v:any)=>s+v,0)),0);
    const newBelievers = cellReports.reduce((s,r)=>s + r.newBelievers,0);
    const zones = new Set(cellReports.map(r=>r.zone));
    const lastTwo = [...cellReports].sort((a,b)=>a.week.localeCompare(b.week)).slice(-2);
    const growth = lastTwo.length===2 ? (((lastTwo[1].attendance.total||0)-(lastTwo[0].attendance.total||0))/Math.max(1,(lastTwo[0].attendance.total||0)))*100 : 0;
    return [
      { id:'1', title:'Active Cells', value: cellReports.length, change: growth, changeType: growth>0?'increase':growth<0?'decrease':'neutral', icon: HomeIcon, color:'blue'},
      { id:'2', title:'Weekly Attendance', value: totalAttendance.toLocaleString(), change: growth, changeType: growth>0?'increase':growth<0?'decrease':'neutral', icon: UsersIcon, color:'green'},
      { id:'3', title:'New Believers', value: newBelievers, change: 0, changeType: 'neutral', icon: HeartIcon, color:'purple'},
      { id:'4', title:'Active Zones', value: zones.size, change: 0, changeType: 'neutral', icon: MapPinIcon, color:'orange'}
    ];
  },[cellReports]);

  const mockCellReports: CellReport[] = [
    {
      id: '1',
      cellName: 'Victory Cell - Ikeja',
      cellLeader: 'Pastor John Doe',
      zone: 'Zone A',
      week: '2024-08-10',
      attendance: { men: 15, women: 20, youth: 8, children: 5, total: 48 },
      newBelievers: 3,
      visitors: 4,
      baptisms: 1,
      classAttendance: 6,
      evangelism: 2,
      followUps: 2,
      prayerRequests: ['Healing for Sister Mary', 'Job opportunity for Brother Paul'],
      testimonies: ['Brother James got promoted', 'Sister Grace received healing'],
      activities: 'Evangelism outreach, Prayer meeting, Bible study',
      submittedAt: '2024-08-10T18:00:00Z',
      status: 'submitted',
      submittedBy: 'john.doe@church.com'
    },
    {
      id: '2',
      cellName: 'Grace Cell - Victoria Island',
      cellLeader: 'Pastor Jane Smith',
      zone: 'Zone B',
      week: '2024-08-10',
      attendance: { men: 12, women: 18, youth: 10, children: 7, total: 47 },
      newBelievers: 2,
      visitors: 3,
      baptisms: 0,
      classAttendance: 5,
      evangelism: 1,
      followUps: 1,
      prayerRequests: ['Marriage blessing for couple in cell'],
      testimonies: ['New family joined the cell'],
      activities: 'Cell meeting, Visitation, Youth program',
      submittedAt: '2024-08-10T19:30:00Z',
      status: 'approved',
      submittedBy: 'jane.smith@church.com'
    }
  ];

  const mockZoneReports: ZoneReport[] = [
    {
      id: '1',
      zoneName: 'Zone A - Mainland',
      zoneLeader: 'Pastor Michael Johnson',
      period: '2024-08-01 to 2024-08-07',
      cellReports: ['1', '3', '5', '7'],
      totalAttendance: 180,
      totalSalvations: 8,
      totalBaptisms: 5,
      visitors: 12,
      activities: 'Zone crusade, Leadership training, Cell planting',
      challenges: 'Need more cell leaders, Transportation issues',
      achievements: 'Started 2 new cells, Increased attendance by 15%',
      status: 'submitted',
      submittedAt: '2024-08-08T10:00:00Z'
    }
  ];

  // Utility Functions
  const handleCreateCellReport = async (formData: CellReportFormState) => {
    setLoading(true);
    try {
      const total = formData.attendance.men + formData.attendance.women + formData.attendance.youth + formData.attendance.children;
      const payload:any = {
        // Map to selected cell and zone by name when possible
        cellId: (()=>{
          const byName = cells.find(c=>c.name.toLowerCase()===formData.cellName.trim().toLowerCase());
          return byName?.id || undefined;
        })(),
        zoneId: (()=>{
          const z = zones.find(z=>z.name.toLowerCase()===(formData.zone||'').trim().toLowerCase());
          if (z) return z.id;
          const byCell = cells.find(c=>c.name.toLowerCase()===formData.cellName.trim().toLowerCase());
          return byCell?.zoneId;
        })(),
        reportDate: new Date(formData.date || new Date()).toISOString(),
        men: formData.attendance.men,
        women: formData.attendance.women,
        youth: formData.attendance.youth,
        children: formData.attendance.children,
        visitors: formData.visitors||0,
        newBelievers: formData.newBelievers||0,
        baptisms: formData.baptisms||0,
        classAttendance: formData.classAttendance||0,
        evangelism: formData.evangelism||0,
        funerals: formData.funerals||0,
        weddings: formData.weddings||0,
        thanksgiving: formData.thanksgiving||0,
        followUps: formData.followUps||0,
        activities: formData.activities,
        prayerRequests: formData.prayerRequests.filter(p=>p.trim()!==''),
        testimonies: formData.testimonies.filter(p=>p.trim()!==''),
        status: 'SUBMITTED',
        submittedById: (()=>{ const idStr = session?.user?.id; const id = idStr? parseInt(idStr): undefined; return Number.isFinite(id as any)? id : undefined; })(),
      };
      if (!payload.cellId || !payload.zoneId) {
        alert('Please pick an existing cell and zone.');
        return;
      }
      if(editingCell){
        await fetch('/api/reports/cells', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id: parseInt(editingCell.id), ...payload }) });
      } else {
        await fetch('/api/reports/cells', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
      }
      // reload
      const res = await fetch('/api/reports/cells?take=500');
      const json = await res.json();
      const mapped: CellReport[] = json.items.map((r:any)=>({
        id: String(r.id),
        cellName: r.cell?.name || 'Cell',
        cellLeader: r.cell?.leader?.name || 'Leader',
        zone: r.zone?.name || 'Zone',
        week: r.reportDate.slice(0,10),
        attendance:{ men:r.men, women:r.women, youth:r.youth, children:r.children, total: r.men+r.women+r.youth+r.children },
        newBelievers: r.newBelievers,
        visitors: r.visitors,
        baptisms: r.baptisms,
        classAttendance: r.classAttendance,
        evangelism: r.evangelism,
        funerals: r.funerals,
        weddings: r.weddings,
        thanksgiving: r.thanksgiving,
        followUps: r.followUps,
        prayerRequests: r.prayerRequests||[],
        testimonies: r.testimonies||[],
        activities: r.activities||'',
        submittedAt: r.submittedAt || r.createdAt,
        status: (r.status||'DRAFT').toLowerCase() as any,
        submittedBy: r.submittedBy?.email || 'unknown'
      }));
      setCellReports(mapped);
      setEditingCell(null);
      setShowCreateModal(false);
  setCellReportForm({ cellName:'', zone:'', date:'', attendance:{men:0,women:0,youth:0,children:0}, newBelievers:0, visitors:0, baptisms:0, classAttendance:0, evangelism:0, funerals:0, weddings:0, thanksgiving:0, followUps:0, prayerRequests:[''], testimonies:[''], activities:'' });
    } catch(e){ console.error(e); } finally { setLoading(false); }
  };

  const deleteCellReport = async (id:string) => {
    if(!confirm('Delete this cell report?')) return;
    try {
      await fetch('/api/reports/cells?id='+id, { method:'DELETE' });
      setCellReports(prev=>prev.filter(r=>r.id!==id));
      setSelectedCellIds(prev=>prev.filter(x=>x!==id));
    } catch(e){ console.error(e); }
  };

  const bulkDeleteCellReports = async () => { if(!confirm(`Delete ${selectedCellIds.length} selected reports?`)) return; for(const id of selectedCellIds){ try { await fetch('/api/reports/cells?id='+id, { method:'DELETE' }); } catch(e){ console.error(e);} } setCellReports(prev=>prev.filter(r=>!selectedCellIds.includes(r.id))); setSelectedCellIds([]); };

  const toggleSelectCell = (id:string) => setSelectedCellIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  const selectAllCurrent = (ids:string[]) => setSelectedCellIds(prev=>ids.every(id=>prev.includes(id))?prev.filter(id=>!ids.includes(id)) : Array.from(new Set([...prev,...ids])));

  const updateCellStatus = async (id:string, status:CellReport['status']) => { try { await fetch('/api/reports/cells', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id: parseInt(id), status: status.toUpperCase() }) }); setCellReports(prev=>prev.map(r=>r.id===id?{...r,status}:r)); } catch(e){ console.error(e);} };

  // Filtering / sorting / pagination pipeline for cell reports
  const processedCellReports = useMemo(()=>{
    let data = [...cellReports];
    if(searchTerm){ const term = searchTerm.toLowerCase(); data = data.filter(r=>r.cellName.toLowerCase().includes(term) || r.cellLeader.toLowerCase().includes(term) || r.zone.toLowerCase().includes(term)); }
    if(cellStatus!=='all') data = data.filter(r=>r.status===cellStatus);
    if(cellZoneFilter!=='all') data = data.filter(r=>r.zone===cellZoneFilter);
    data.sort((a,b)=>{
      let cmp=0; if(cellSort==='week') cmp = a.week.localeCompare(b.week); else if(cellSort==='cellName') cmp = a.cellName.localeCompare(b.cellName); else if(cellSort==='attendance') cmp = (a.attendance.total||0)-(b.attendance.total||0); else if(cellSort==='status') cmp = a.status.localeCompare(b.status); return cellSortDir==='asc'?cmp:-cmp; });
    const total = data.length; const start = (cellPage-1)*cellPageSize; const pageData = data.slice(start,start+cellPageSize);
    return { total, data: pageData, all:data };
  },[cellReports, searchTerm, cellStatus, cellZoneFilter, cellSort, cellSortDir, cellPage, cellPageSize]);

  // ================= Zone Reports Aggregation =================
  interface DerivedZoneReport { id:string; zoneName:string; week:string; cellCount:number; attendance:{men:number; women:number; youth:number; children:number; total:number}; newBelievers:number; baptisms:number; visitors:number; classAttendance:number; evangelism:number; funerals:number; weddings:number; thanksgiving:number; followUps:number; sourceCellIds:string[]; }
  const allWeeks = useMemo(()=> Array.from(new Set(cellReports.map(r=>r.week))).sort(), [cellReports]);
  const derivedZoneReports = useMemo(()=>{
    const map: Record<string,DerivedZoneReport> = {};
    cellReports.forEach(r=>{
      const key = r.zone + '|' + r.week;
      if(!map[key]){
        map[key] = { id:key, zoneName:r.zone, week:r.week, cellCount:0, attendance:{men:0,women:0,youth:0,children:0,total:0}, newBelievers:0, baptisms:0, visitors:0, classAttendance:0, evangelism:0, funerals:0, weddings:0, thanksgiving:0, followUps:0, sourceCellIds:[] };
      }
      const z = map[key];
      z.cellCount += 1;
      z.attendance.men += r.attendance.men;
      z.attendance.women += r.attendance.women;
      z.attendance.youth += r.attendance.youth;
      z.attendance.children += r.attendance.children;
      z.attendance.total += (r.attendance.total|| (r.attendance.men+r.attendance.women+r.attendance.youth+r.attendance.children));
      z.newBelievers += r.newBelievers||0;
      z.baptisms += r.baptisms||0;
      z.visitors += r.visitors||0;
      z.classAttendance += r.classAttendance||0;
      z.evangelism += r.evangelism||0;
      z.funerals += r.funerals||0;
      z.weddings += r.weddings||0;
      z.thanksgiving += r.thanksgiving||0;
      z.followUps += r.followUps||0;
      z.sourceCellIds.push(r.id);
    });
    let list = Object.values(map);
    if(zoneSearch){ const term = zoneSearch.toLowerCase(); list = list.filter(z=>z.zoneName.toLowerCase().includes(term)); }
    if(zoneWeekFilter!=='all'){ list = list.filter(z=>z.week===zoneWeekFilter); }
    list.sort((a,b)=>{
      let cmp=0; if(zoneSort==='zone') cmp=a.zoneName.localeCompare(b.zoneName); else if(zoneSort==='week') cmp=a.week.localeCompare(b.week); else if(zoneSort==='attendance') cmp=a.attendance.total-b.attendance.total; else if(zoneSort==='salvations') cmp=a.newBelievers-b.newBelievers; return zoneSortDir==='asc'?cmp:-cmp; });
    const total = list.length; const start = (zonePage-1)*zonePageSize; const pageData = list.slice(start,start+zonePageSize);
    return { total, data: pageData, all:list };
  },[cellReports, zoneSearch, zoneWeekFilter, zoneSort, zoneSortDir, zonePage, zonePageSize]);

  const exportZonesExcel = () => { const rows = derivedZoneReports.all.map(z=>({ Zone:z.zoneName, Week:z.week, Cells:z.cellCount, Attendance:z.attendance.total, Men:z.attendance.men, Women:z.attendance.women, Youth:z.attendance.youth, Children:z.attendance.children, NewBelievers:z.newBelievers, Baptisms:z.baptisms, Visitors:z.visitors, ClassAttendance:z.classAttendance, Evangelism:z.evangelism, Funerals:z.funerals, Weddings:z.weddings, Thanksgiving:z.thanksgiving, FollowUps:z.followUps })); const ws=XLSX.utils.json_to_sheet(rows); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Zone Reports'); XLSX.writeFile(wb,'zone_reports.xlsx'); };
  const exportZonesPDF = () => { const doc=new jsPDF(); doc.setFontSize(14); doc.text('Zone Reports',10,10); doc.setFontSize(9); let y=18; derivedZoneReports.all.forEach(z=>{ if(y>270){doc.addPage(); y=10;} doc.text(`${z.zoneName} | ${z.week} | Att:${z.attendance.total} | New:${z.newBelievers} | Bapt:${z.baptisms}`,10,y); y+=5; }); doc.save('zone_reports.pdf'); };

  // ================= Half-Year Enhancements =================
  const generateHalfYearFromRange = async () => {
    if(!halfYearRange.start || !halfYearRange.end) { alert('Select start and end dates'); return; }
    setHalfYearGenerating(true);
    try {
      const startISO = new Date(halfYearRange.start).toISOString();
      const endISO = new Date(halfYearRange.end).toISOString();
      const label = `${startISO.slice(0,10)} to ${endISO.slice(0,10)}`;
      const res = await fetch('/api/reports/half-year', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ periodLabel: label, periodStart: startISO, periodEnd: endISO }) });
      if(!res.ok) throw new Error('Failed to generate');
      const r = await res.json();
      setHalfYearReports(prev=>[
        {
          id: String(r.id),
          title: r.periodLabel,
          period: `${new Date(r.periodStart).toISOString().slice(0,10)} to ${new Date(r.periodEnd).toISOString().slice(0,10)}`,
          zones: [],
          summary: { totalAttendance:r.totalAttendance, totalSalvations:r.totalSalvations, totalBaptisms:r.totalBaptisms, growthRate:r.growthRate, activeZones:r.activeZones, activeCells:r.activeCells, totalVisitors:r.totalVisitors, totalClassAttendance:r.totalClassAttendance },
          financialHighlights:{ income:r.financialIncome, expenses:r.financialExpenses, projects:r.projects||[] },
          leadershipUpdates: r.leadershipNotes||'',
          achievements: r.achievements||[],
          challenges: r.challenges||[],
          futureGoals: r.futureGoals||[],
          status: (r.status||'DRAFT').toLowerCase(),
          createdAt: r.createdAt,
        },
        ...prev,
      ]);
    } catch(e){ console.error(e); alert('Failed to generate half-year report'); } finally { setHalfYearGenerating(false); }
  };

  const exportHalfYearExcel = () => { const rows = halfYearReports.map(r=>({ Title:r.title, Period:r.period, Attendance:r.summary.totalAttendance, Salvations:r.summary.totalSalvations, Baptisms:r.summary.totalBaptisms, Visitors:r.summary.totalVisitors||0, ClassAttendance:r.summary.totalClassAttendance||0, Zones:r.summary.activeZones, Cells:r.summary.activeCells, GrowthRate:r.summary.growthRate.toFixed(2)+'%' })); const ws=XLSX.utils.json_to_sheet(rows); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Half Year'); XLSX.writeFile(wb,'half_year_reports.xlsx'); };
  const exportHalfYearPDF = () => { const doc=new jsPDF(); doc.setFontSize(14); doc.text('Half-Year / Development Reports',10,10); doc.setFontSize(9); let y=18; halfYearReports.forEach(r=>{ if(y>270){ doc.addPage(); y=10;} doc.text(`${r.period} | Att:${r.summary.totalAttendance} | Salv:${r.summary.totalSalvations} | Bapt:${r.summary.totalBaptisms} | Growth:${r.summary.growthRate.toFixed(1)}%`,10,y); y+=5; }); doc.save('half_year_reports.pdf'); };

  // Export helpers
  const exportCellsCSV = (ids?:string[]) => {
    const rows = (ids? cellReports.filter(r=>ids.includes(r.id)) : processedCellReports.all).map(r=>({
      Cell: r.cellName,
      Zone: r.zone,
      Week: r.week,
      Attendance: r.attendance.total||0,
      Men: r.attendance.men,
      Women: r.attendance.women,
      Youth: r.attendance.youth,
      Children: r.attendance.children,
      NewBelievers: r.newBelievers,
      FollowUps: r.followUps,
      Status: r.status
    }));
    const header = Object.keys(rows[0]||{}); const csv=[header.join(','), ...rows.map(r=>header.map(h=>`"${String((r as any)[h]??'').replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='cell_reports.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const exportCellsExcel = (ids?:string[]) => { const rows = (ids? cellReports.filter(r=>ids.includes(r.id)) : processedCellReports.all).map(r=>({
    Cell: r.cellName, Zone: r.zone, Week: r.week, Attendance: r.attendance.total||0, Men: r.attendance.men, Women: r.attendance.women, Youth: r.attendance.youth, Children: r.attendance.children, NewBelievers: r.newBelievers, FollowUps: r.followUps, Status: r.status
  })); const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Cell Reports'); XLSX.writeFile(wb,'cell_reports.xlsx'); };

  const exportCellsPDF = (ids?:string[]) => { const doc = new jsPDF(); doc.setFontSize(14); doc.text('Cell Reports',10,10); doc.setFontSize(9); let y=18; const rows=(ids? cellReports.filter(r=>ids.includes(r.id)) : processedCellReports.all); rows.forEach(r=>{ if(y>270){ doc.addPage(); y=10;} doc.text(`${r.cellName} | ${r.zone} | ${r.week} | Att: ${(r.attendance.total||0)} | New: ${r.newBelievers} | Status: ${r.status}`,10,y); y+=6; }); doc.save('cell_reports.pdf'); };

  const printCells = (ids?:string[]) => { const rows=(ids? cellReports.filter(r=>ids.includes(r.id)) : processedCellReports.all); const html = `<html><head><title>Cell Reports</title><style>body{font-family:system-ui;padding:16px;} table{border-collapse:collapse;width:100%;} th,td{border:1px solid #ccc;padding:4px 8px;font-size:12px;} th{background:#f5f5f5;}</style></head><body><h2>Cell Reports</h2><table><thead><tr><th>Cell</th><th>Zone</th><th>Week</th><th>Attendance</th><th>New Believers</th><th>Status</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.cellName}</td><td>${r.zone}</td><td>${r.week}</td><td>${r.attendance.total||0}</td><td>${r.newBelievers}</td><td>${r.status}</td></tr>`).join('')}</tbody></table></body></html>`; const w = window.open('','_blank'); if(!w) return; w.document.write(html); w.document.close(); w.print(); };

  // ================= Derived Aggregations & Chart Data =================
  const weeklySorted = useMemo(()=>[...cellReports].sort((a,b)=>a.week.localeCompare(b.week)),[cellReports]);
  const attendanceTrendData = useMemo(()=>{
    const labels = weeklySorted.map(r=>r.week.slice(5));
    return {
      labels,
      datasets:[
        {
          label:'Attendance',
          data: weeklySorted.map(r=>r.attendance.total||0),
          borderColor:'#6d28d9',
          backgroundColor:'rgba(109,40,217,0.15)',
          fill:true,
          tension:.3
        },
        {
          label:'New Believers',
            data: weeklySorted.map(r=>r.newBelievers||0),
            borderColor:'#16a34a',
            backgroundColor:'rgba(16,163,74,0.15)',
            fill:true,
            tension:.3
        }
      ]
    };
  },[weeklySorted]);

  const baptismBarData = useMemo(()=>{
    const zoneMap: Record<string,{baptisms:number; salvations:number}> = {};
    cellReports.forEach(r=>{ zoneMap[r.zone] = zoneMap[r.zone]||{baptisms:0,salvations:0}; zoneMap[r.zone].baptisms += r.baptisms||0; zoneMap[r.zone].salvations += r.newBelievers||0; });
    const zones = Object.keys(zoneMap).sort();
    return {
      labels: zones,
      datasets:[
        { label:'Baptisms', data: zones.map(z=>zoneMap[z].baptisms), backgroundColor:'#2563eb' },
        { label:'Salvations', data: zones.map(z=>zoneMap[z].salvations), backgroundColor:'#f59e0b' }
      ]
    };
  },[cellReports]);

  // Half-year aggregation (placeholder)
  const generateHalfYearReport = async () => {
    // Generate server-backed mid-year for current year (Jan-Jun)
    const year = new Date().getFullYear();
    const periodStart = new Date(Date.UTC(year, 0, 1)).toISOString();
    const periodEnd = new Date(Date.UTC(year, 5, 30, 23, 59, 59)).toISOString();
    try {
      const res = await fetch('/api/reports/half-year', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ periodLabel:`Jan-Jun ${year}`, periodStart, periodEnd }) });
      if (!res.ok) throw new Error('Failed to generate');
      const r = await res.json();
      setHalfYearReports(prev=>[
        {
          id: String(r.id),
          title: r.periodLabel,
          period: `${new Date(r.periodStart).toISOString().slice(0,10)} to ${new Date(r.periodEnd).toISOString().slice(0,10)}`,
          zones: [],
          summary: { totalAttendance:r.totalAttendance, totalSalvations:r.totalSalvations, totalBaptisms:r.totalBaptisms, growthRate:r.growthRate, activeZones:r.activeZones, activeCells:r.activeCells, totalVisitors:r.totalVisitors, totalClassAttendance:r.totalClassAttendance },
          financialHighlights:{ income:r.financialIncome, expenses:r.financialExpenses, projects:r.projects||[] },
          leadershipUpdates: r.leadershipNotes||'',
          achievements: r.achievements||[],
          challenges: r.challenges||[],
          futureGoals: r.futureGoals||[],
          status: (r.status||'DRAFT').toLowerCase(),
          createdAt: r.createdAt,
        },
        ...prev,
      ]);
      alert('Half-year report generated.');
    } catch (e) {
      console.error(e);
      alert('Failed to generate half-year report');
    }
  };

  // Editing handler
  const startEditCell = (report:CellReport) => { setEditingCell(report); setCellReportForm({ cellName: report.cellName, zone: report.zone, date: report.week, attendance: {men:report.attendance.men,women:report.attendance.women,youth:report.attendance.youth,children:report.attendance.children}, newBelievers:report.newBelievers, visitors:report.visitors||0, baptisms:report.baptisms||0, classAttendance:report.classAttendance||0, evangelism:report.evangelism||0, funerals:report.funerals||0, weddings:report.weddings||0, thanksgiving:report.thanksgiving||0, followUps:report.followUps, prayerRequests:[...report.prayerRequests, ''], testimonies:[...report.testimonies,''], activities:report.activities }); setShowCreateModal(true); };

  const exportReport = async (reportId: string, format: 'excel' | 'pdf' | 'word') => {
    setLoading(true);
    try {
      console.log(`Exporting report ${reportId} as ${format}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert(`Report exported as ${format.toUpperCase()} successfully!`);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveReport = async (reportId: string) => {
    setLoading(true);
    try {
      console.log(`Approving report ${reportId}`);
      await new Promise(resolve => setTimeout(resolve, 500));
      alert('Report approved successfully!');
    } catch (error) {
      console.error('Approval failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') return <Loading />;
  if (!session) return null;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Report Management System (RMS)
          </h1>
          <p className="text-gray-600">
            Comprehensive reporting system for Efatha Church - Cell Reports • Zone Reports • Half-Year Reports • Analytics
          </p>
        </div>

        {/* Quick Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {dashboardMetrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div key={metric.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`p-3 rounded-lg ${
                      metric.color === 'blue' ? 'bg-blue-100' :
                      metric.color === 'green' ? 'bg-green-100' :
                      metric.color === 'purple' ? 'bg-purple-100' :
                      'bg-orange-100'
                    }`}>
                      <Icon className={`h-6 w-6 ${
                        metric.color === 'blue' ? 'text-blue-600' :
                        metric.color === 'green' ? 'text-green-600' :
                        metric.color === 'purple' ? 'text-purple-600' :
                        'text-orange-600'
                      }`} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {metric.value}
                    </p>
                    <div className="flex items-center justify-end mt-1">
                      {metric.changeType === 'increase' ? (
                        <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                      ) : metric.changeType === 'decrease' ? (
                        <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                      ) : null}
                      <span className={`text-sm font-medium ${
                        metric.changeType === 'increase' ? 'text-green-600' :
                        metric.changeType === 'decrease' ? 'text-red-600' :
                        'text-gray-500'
                      }`}>
                        {metric.change > 0 ? '+' : ''}{metric.change}%
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mt-2">{metric.title}</p>
              </div>
            );
          })}
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-8 border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6 overflow-x-auto">
              {[
                { id: 'overview', name: 'Overview', icon: ChartBarIcon },
                { id: 'cell-reports', name: 'Cell Reports', icon: HomeIcon },
                { id: 'zone-reports', name: 'Zone Reports', icon: MapPinIcon },
                { id: 'half-year', name: 'Half-Year Reports', icon: DocumentTextIcon },
                { id: 'analytics', name: 'Analytics', icon: PresentationChartLineIcon }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-2" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {canCreateCellReports && (
                    <button 
                      onClick={() => setShowCreateModal(true)}
                      className="flex items-center p-4 border-2 border-purple-200 rounded-xl hover:border-purple-300 transition-colors group"
                    >
                      <PlusIcon className="h-8 w-8 text-purple-600 mr-3 group-hover:scale-110 transition-transform" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Create Cell Report</p>
                        <p className="text-sm text-gray-500">Submit weekly cell data</p>
                      </div>
                    </button>
                  )}
                  {canCreateZoneReports && (
                    <button className="flex items-center p-4 border-2 border-green-200 rounded-xl hover:border-green-300 transition-colors group">
                      <DocumentTextIcon className="h-8 w-8 text-green-600 mr-3 group-hover:scale-110 transition-transform" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Zone Report</p>
                        <p className="text-sm text-gray-500">Aggregate zone data</p>
                      </div>
                    </button>
                  )}
                  <button className="flex items-center p-4 border-2 border-blue-200 rounded-xl hover:border-blue-300 transition-colors group">
                    <ChartBarIcon className="h-8 w-8 text-blue-600 mr-3 group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                      <p className="font-medium text-gray-900">View Analytics</p>
                      <p className="text-sm text-gray-500">Detailed insights & trends</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Recent Reports Activity</h3>
                <div className="space-y-4">
          <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                    <CheckCircleIcon className="h-6 w-6 text-green-500 mt-1" />
                    <div>
            <p className="text-gray-900 font-medium">Victory Cell report approved</p>
            <p className="text-gray-500 text-sm">Pastor John Doe • 2 hours ago</p>
                    </div>
                  </div>
          <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                    <InformationCircleIcon className="h-6 w-6 text-blue-500 mt-1" />
                    <div>
            <p className="text-gray-900 font-medium">Zone A report submitted</p>
            <p className="text-gray-500 text-sm">Pastor Michael Johnson • 5 hours ago</p>
                    </div>
                  </div>
          <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                    <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mt-1" />
                    <div>
            <p className="text-gray-900 font-medium">Grace Cell report pending review</p>
            <p className="text-gray-500 text-sm">Pastor Jane Smith • 1 day ago</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Automated Reminders */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex items-center mb-4">
                  <BellIcon className="h-6 w-6 text-orange-500 mr-2" />
          <h3 className="text-xl font-semibold text-gray-900">Automated Reminders</h3>
                </div>
                <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div>
            <p className="font-medium text-gray-900">Weekly Cell Reports Due</p>
            <p className="text-sm text-gray-600">25 cell leaders haven't submitted this week's report</p>
                    </div>
                    <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors">
                      Send Reminder
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cell Reports Tab */}
          {activeTab === 'cell-reports' && (
            <div className="space-y-6">
              {/* Filters and Actions */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input type="text" value={searchTerm} onChange={e=>{setSearchTerm(e.target.value); setCellPage(1);}} placeholder="Search..." className="pl-10 pr-3 py-2 border rounded-lg bg-white text-sm" />
                      </div>
                      <select value={cellStatus} onChange={e=>{setCellStatus(e.target.value as any); setCellPage(1);}} className="py-2 px-3 border rounded-lg text-sm bg-white">
                        <option value="all">All Status</option>
                        <option value="draft">Draft</option>
                        <option value="submitted">Submitted</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="approved">Approved</option>
                      </select>
                      <select value={cellZoneFilter} onChange={e=>{setCellZoneFilter(e.target.value); setCellPage(1);}} className="py-2 px-3 border rounded-lg text-sm bg-white">
                        {allZones.map(z=> <option key={z} value={z}>{z==='all'?'All Zones':z}</option>)}
                      </select>
                      <select value={cellSort} onChange={e=>setCellSort(e.target.value as any)} className="py-2 px-3 border rounded-lg text-sm bg-white">
                        <option value="week">Week</option>
                        <option value="cellName">Name</option>
                        <option value="attendance">Attendance</option>
                        <option value="status">Status</option>
                      </select>
                      <button onClick={()=>setCellSortDir(d=>d==='asc'?'desc':'asc')} className="px-2 py-2 border rounded-lg text-xs">{cellSortDir==='asc'?'Asc':'Desc'}</button>
                      <select value={cellPageSize} onChange={e=>{setCellPageSize(parseInt(e.target.value)||5); setCellPage(1);}} className="py-2 px-3 border rounded-lg text-sm bg-white">
                        {[5,10,20].map(n=> <option key={n} value={n}>{n}/page</option>)}
                      </select>
                      <button onClick={()=>selectAllCurrent(processedCellReports.data.map(r=>r.id))} className="px-3 py-2 border rounded-lg text-sm">{processedCellReports.data.every(r=>selectedCellIds.includes(r.id)) && processedCellReports.data.length>0 ? 'Unselect Page' : 'Select Page'}</button>
                      {selectedCellIds.length>0 && <button onClick={bulkDeleteCellReports} className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm">Delete ({selectedCellIds.length})</button>}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button onClick={()=>exportCellsCSV(selectedCellIds.length?selectedCellIds:undefined)} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> CSV</button>
                      <button onClick={()=>exportCellsExcel(selectedCellIds.length?selectedCellIds:undefined)} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> Excel</button>
                      <button onClick={()=>exportCellsPDF(selectedCellIds.length?selectedCellIds:undefined)} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> PDF</button>
                      <button onClick={()=>printCells(selectedCellIds.length?selectedCellIds:undefined)} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><PrinterIcon className="w-4 h-4" /> Print</button>
                      {canCreateCellReports && (
                        <button onClick={()=>{ setEditingCell(null); setShowCreateModal(true); }} className="bg-purple-600 text-white px-5 py-2 rounded-lg text-sm flex items-center gap-1"><PlusIcon className="w-4 h-4" /> New</button>
                      )}
                    </div>
                  </div>
              </div>

              {/* Cell Reports List */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Weekly Cell Reports</h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {processedCellReports.data.map(report => (
                    <div key={report.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <input type="checkbox" className="mt-1 w-4 h-4" checked={selectedCellIds.includes(report.id)} onChange={()=>toggleSelectCell(report.id)} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-lg font-medium text-gray-900">{report.cellName}</h4>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{report.zone}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{report.week}</span>
                              <select value={report.status} onChange={e=>updateCellStatus(report.id, e.target.value as any)} className="text-xs border rounded px-1 py-0.5 bg-white">
                                <option value="draft">Draft</option>
                                <option value="submitted">Submitted</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="approved">Approved</option>
                              </select>
                            </div>
                            <p className="text-gray-600 text-sm mt-1">Leader: {report.cellLeader}</p>
                            <div className="flex flex-wrap gap-3 mt-3 text-xs">
                              <div className="px-3 py-1 bg-gray-100 rounded">Attendance: <span className="font-semibold">{report.attendance.total || 0}</span></div>
                              <div className="px-3 py-1 bg-gray-100 rounded">New: <span className="font-semibold">{report.newBelievers}</span></div>
                              <div className="px-3 py-1 bg-gray-100 rounded">Follow Ups: <span className="font-semibold">{report.followUps}</span></div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 md:ml-4">
                          <button onClick={()=>startEditCell(report)} className="p-2 text-gray-400 hover:text-purple-600" title="Edit"><PencilIcon className="w-5 h-5" /></button>
                          <button onClick={()=>deleteCellReport(report.id)} className="p-2 text-gray-400 hover:text-red-600" title="Delete"><TrashIcon className="w-5 h-5" /></button>
                          <button onClick={()=>exportCellsPDF([report.id])} className="p-2 text-gray-400 hover:text-gray-600" title="Export PDF"><ArrowDownTrayIcon className="w-5 h-5" /></button>
                          {canApproveReports && report.status==='submitted' && <button onClick={()=>approveReport(report.id)} className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600">Approve</button>}
                        </div>
                      </div>
                    </div>
                  ))}
                  {processedCellReports.data.length===0 && (
                    <div className="p-6 text-center text-sm text-gray-500">No reports found for filters.</div>
                  )}
                </div>
                <div className="flex items-center justify-between px-6 py-3 text-sm bg-gray-50">
                  <div>Page {cellPage} of {Math.max(1, Math.ceil(processedCellReports.total / cellPageSize))} • {processedCellReports.total} reports</div>
                  <div className="flex gap-2">
                    <button disabled={cellPage===1} onClick={()=>setCellPage(p=>Math.max(1,p-1))} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
                    <button disabled={cellPage>=Math.ceil(processedCellReports.total / cellPageSize)} onClick={()=>setCellPage(p=>p+1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Zone Reports Tab */}
          {activeTab === 'zone-reports' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex flex-wrap gap-3 items-center">
                    <div className="relative">
                      <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input value={zoneSearch} onChange={e=>{setZoneSearch(e.target.value); setZonePage(1);}} placeholder="Search zone..." className="pl-10 pr-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <select value={zoneWeekFilter} onChange={e=>{setZoneWeekFilter(e.target.value); setZonePage(1);}} className="py-2 px-3 border rounded-lg text-sm">
                      <option value="all">All Weeks</option>
                      {allWeeks.map(w=> <option key={w} value={w}>{w}</option>)}
                    </select>
                    <select value={zoneSort} onChange={e=>setZoneSort(e.target.value as any)} className="py-2 px-3 border rounded-lg text-sm">
                      <option value="attendance">Attendance</option>
                      <option value="salvations">Salvations</option>
                      <option value="zone">Zone</option>
                      <option value="week">Week</option>
                    </select>
                    <button onClick={()=>setZoneSortDir(d=>d==='asc'?'desc':'asc')} className="px-3 py-2 border rounded text-xs">{zoneSortDir==='asc'?'Asc':'Desc'}</button>
                    <select value={zonePageSize} onChange={e=>{setZonePageSize(parseInt(e.target.value)||5); setZonePage(1);}} className="py-2 px-3 border rounded-lg text-sm">
                      {[5,10,20].map(n=> <option key={n} value={n}>{n}/page</option>)}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={exportZonesExcel} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> Excel</button>
                    <button onClick={exportZonesPDF} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> PDF</button>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Zone Reports (Derived)</h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {derivedZoneReports.data.map(z=> (
                    <div key={z.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-lg font-medium text-gray-900">{z.zoneName}</h4>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{z.week}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">Cells: {z.cellCount}</span>
                          </div>
                          <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                            <div className="px-2 py-1 bg-gray-100 rounded">Attendance: <span className="font-semibold">{z.attendance.total}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Salvations: <span className="font-semibold">{z.newBelievers}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Baptisms: <span className="font-semibold">{z.baptisms}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Visitors: <span className="font-semibold">{z.visitors}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Class: <span className="font-semibold">{z.classAttendance}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Evangelism: <span className="font-semibold">{z.evangelism}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Funerals: <span className="font-semibold">{z.funerals}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Weddings: <span className="font-semibold">{z.weddings}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">Thanks: <span className="font-semibold">{z.thanksgiving}</span></div>
                            <div className="px-2 py-1 bg-gray-100 rounded">FollowUps: <span className="font-semibold">{z.followUps}</span></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {derivedZoneReports.data.length===0 && (
                    <div className="p-6 text-center text-sm text-gray-500">No derived zone reports for filters.</div>
                  )}
                </div>
                <div className="flex items-center justify-between px-6 py-3 text-sm bg-gray-50">
                  <div>Page {zonePage} of {Math.max(1, Math.ceil(derivedZoneReports.total / zonePageSize))} • {derivedZoneReports.total} zone reports</div>
                  <div className="flex gap-2">
                    <button disabled={zonePage===1} onClick={()=>setZonePage(p=>Math.max(1,p-1))} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
                    <button disabled={zonePage>=Math.ceil(derivedZoneReports.total / zonePageSize)} onClick={()=>setZonePage(p=>p+1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Half-Year Tab */}
          {activeTab === 'half-year' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold text-gray-900">Half-Year / Development Reports</h3>
                    <p className="text-gray-600 text-sm max-w-2xl">Aggregate performance across zones for strategic leadership insight. Generate reports for any custom date range or quick mid-year snapshot.</p>
                    <div className="flex flex-wrap gap-3 items-end">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Start Date</label>
                        <input type="date" value={halfYearRange.start} onChange={e=>setHalfYearRange(r=>({...r,start:e.target.value}))} className="border px-2 py-1 rounded text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">End Date</label>
                        <input type="date" value={halfYearRange.end} onChange={e=>setHalfYearRange(r=>({...r,end:e.target.value}))} className="border px-2 py-1 rounded text-sm" />
                      </div>
                      <button disabled={halfYearGenerating} onClick={generateHalfYearFromRange} className="px-4 h-9 bg-purple-600 text-white rounded text-sm disabled:opacity-50 flex items-center gap-1"><PlusIcon className="w-4 h-4" /> {halfYearGenerating? 'Generating...':'Generate Range'}</button>
                      <button onClick={generateHalfYearReport} className="px-4 h-9 bg-indigo-600 text-white rounded text-sm flex items-center gap-1"><PlusIcon className="w-4 h-4" /> Quick Mid-Year</button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={exportHalfYearExcel} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> Excel</button>
                    <button onClick={exportHalfYearPDF} className="px-4 py-2 border rounded-lg text-sm flex items-center gap-1"><ArrowDownTrayIcon className="w-4 h-4" /> PDF</button>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                {halfYearReports.length===0 && (
                  <div className="text-center py-16">
                    <DocumentTextIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No development reports yet</p>
                  </div>
                )}
                <div className="space-y-5">
                  {halfYearReports.map(r=> (
                    <div key={r.id} className="border rounded-lg overflow-hidden">
                      <div className="p-4 bg-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                          <h4 className="font-semibold text-gray-900">{r.title}</h4>
                          <p className="text-xs text-gray-500">{r.period}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="px-2 py-1 bg-white rounded border">Attendance: {r.summary.totalAttendance}</span>
                          <span className="px-2 py-1 bg-white rounded border">Salvations: {r.summary.totalSalvations}</span>
                          <span className="px-2 py-1 bg-white rounded border">Baptisms: {r.summary.totalBaptisms}</span>
                          <span className="px-2 py-1 bg-white rounded border">Visitors: {r.summary.totalVisitors||0}</span>
                          <span className="px-2 py-1 bg-white rounded border">Class: {r.summary.totalClassAttendance||0}</span>
                          <span className="px-2 py-1 bg-white rounded border">Zones: {r.summary.activeZones}</span>
                          <span className="px-2 py-1 bg-white rounded border">Cells: {r.summary.activeCells}</span>
                          <span className="px-2 py-1 bg-white rounded border">Growth: {r.summary.growthRate.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Analytics Dashboard</h3>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Attendance & New Believers Trend</h4>
                  <div className="h-64 bg-white rounded border p-2">
                    {attendanceTrendData.labels.length? <Line data={attendanceTrendData} options={{responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom'}}, scales:{x:{grid:{display:false}}, y:{beginAtZero:true}}}} /> : <div className="h-full flex items-center justify-center text-gray-400 text-sm">Not enough data</div>}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Zone Salvations & Baptisms</h4>
                  <div className="h-64 bg-white rounded border p-2">
                    {baptismBarData.labels.length? <Bar data={baptismBarData} options={{responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom'}}, scales:{x:{stacked:false},y:{beginAtZero:true}}}} /> : <div className="h-full flex items-center justify-center text-gray-400 text-sm">No zone data</div>}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Create Cell Report Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 md:w-[600px] shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">{editingCell? 'Edit Cell Report' : 'Create Cell Report'}</h3>
                  <button 
                    onClick={() => setShowCreateModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cell Name
                    </label>
                    <input
                      type="text"
                      value={cellReportForm.cellName}
                      onChange={(e) => setCellReportForm({...cellReportForm, cellName: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 bg-white text-gray-900"
                      placeholder="Enter cell name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                    <select value={(cellReportForm as any).zone||''} onChange={e=>setCellReportForm({...cellReportForm, zone: e.target.value})} className="w-full px-3 py-2 border rounded-md bg-white">
                      <option value="">Select zone</option>
                      {zones.map(z=> <option key={z.id} value={z.name}>{z.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cell</label>
                    <select value={cellReportForm.cellName} onChange={e=>setCellReportForm({...cellReportForm, cellName: e.target.value})} className="w-full px-3 py-2 border rounded-md bg-white">
                      <option value="">Select cell</option>
                      {cells
                        .filter(c=> !cellReportForm.zone || zones.find(z=>z.name===cellReportForm.zone)?.id===c.zoneId)
                        .map(c=> <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Men</label>
                      <input
                        type="number"
                        value={cellReportForm.attendance.men}
                        onChange={(e) => setCellReportForm({
                          ...cellReportForm, 
                          attendance: {...cellReportForm.attendance, men: parseInt(e.target.value) || 0}
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 bg-white text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Women</label>
                      <input
                        type="number"
                        value={cellReportForm.attendance.women}
                        onChange={(e) => setCellReportForm({
                          ...cellReportForm, 
                          attendance: {...cellReportForm.attendance, women: parseInt(e.target.value) || 0}
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 bg-white text-gray-900"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Believers</label>
                      <input type="number" value={cellReportForm.newBelievers} onChange={e=>setCellReportForm({...cellReportForm, newBelievers: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Follow Ups</label>
                      <input type="number" value={cellReportForm.followUps} onChange={e=>setCellReportForm({...cellReportForm, followUps: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Visitors</label>
                      <input type="number" value={cellReportForm.visitors} onChange={e=>setCellReportForm({...cellReportForm, visitors: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Baptisms</label>
                      <input type="number" value={cellReportForm.baptisms} onChange={e=>setCellReportForm({...cellReportForm, baptisms: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Class Attend.</label>
                      <input type="number" value={cellReportForm.classAttendance} onChange={e=>setCellReportForm({...cellReportForm, classAttendance: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Evangelism</label>
                      <input type="number" value={cellReportForm.evangelism} onChange={e=>setCellReportForm({...cellReportForm, evangelism: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Funerals</label>
                      <input type="number" value={cellReportForm.funerals} onChange={e=>setCellReportForm({...cellReportForm, funerals: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Weddings</label>
                      <input type="number" value={cellReportForm.weddings} onChange={e=>setCellReportForm({...cellReportForm, weddings: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Thanksgiving</label>
                      <input type="number" value={cellReportForm.thanksgiving} onChange={e=>setCellReportForm({...cellReportForm, thanksgiving: parseInt(e.target.value)||0})} className="w-full px-3 py-2 border rounded-md bg-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Activities</label>
                    <textarea
                      value={cellReportForm.activities}
                      onChange={(e) => setCellReportForm({...cellReportForm, activities: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 bg-white text-gray-900"
                      placeholder="Describe cell activities for the week..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prayer Requests</label>
                    <div className="space-y-2">
                      {cellReportForm.prayerRequests.map((p,i)=>(
                        <input key={i} value={p} onChange={e=>{ const arr=[...cellReportForm.prayerRequests]; arr[i]=e.target.value; setCellReportForm({...cellReportForm, prayerRequests: arr}); }} className="w-full px-3 py-2 border rounded-md bg-white text-sm" placeholder={`Request ${i+1}`} />
                      ))}
                      <button type="button" onClick={()=>setCellReportForm({...cellReportForm, prayerRequests:[...cellReportForm.prayerRequests,'']})} className="text-xs text-purple-600">+ Add Request</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Testimonies</label>
                    <div className="space-y-2">
                      {cellReportForm.testimonies.map((p,i)=>(
                        <input key={i} value={p} onChange={e=>{ const arr=[...cellReportForm.testimonies]; arr[i]=e.target.value; setCellReportForm({...cellReportForm, testimonies: arr}); }} className="w-full px-3 py-2 border rounded-md bg-white text-sm" placeholder={`Testimony ${i+1}`} />
                      ))}
                      <button type="button" onClick={()=>setCellReportForm({...cellReportForm, testimonies:[...cellReportForm.testimonies,'']})} className="text-xs text-purple-600">+ Add Testimony</button>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreateCellReport(cellReportForm)}
                      disabled={loading}
                      className="px-4 py-2 text-sm font-medium text-white bg-purple-600 border border-transparent rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : editingCell? 'Save Changes':'Submit Report'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
