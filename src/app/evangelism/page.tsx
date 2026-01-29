'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
import {
  HeartIcon,
  PlusIcon,
  MapPinIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  CheckCircleIcon,
  ClockIcon,
  Squares2X2Icon,
  Bars3BottomLeftIcon,
  StarIcon,
  ChatBubbleLeftRightIcon,
  AcademicCapIcon,
  HomeIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';

// Types
interface HarvestRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  age?: number;
  gender: 'male' | 'female';
  dateConverted: string;
  leadBy: string;
  followUpStatus: 'pending' | 'contacted' | 'baptized' | 'integrated';
  notes: string;
  territory?: string;
  nextFollowUp?: string;
}

interface OutreachActivity {
  id: string;
  name: string;
  type: 'crusade' | 'door-to-door' | 'street' | 'campus' | 'hospital' | 'market' | 'other';
  location: string;
  date: string;
  teamLeader: string;
  teamMembers: string[];
  conversions: number;
  contactsMade: number;
  booksDistributed: number;
  status: 'planned' | 'ongoing' | 'completed' | 'cancelled';
  notes?: string;
}

interface Territory {
  id: string;
  name: string;
  type: 'residential' | 'commercial' | 'campus' | 'rural' | 'urban';
  assignedTo: string;
  coverage: number; // percentage
  lastVisited?: string;
  households: number;
  contactsMade: number;
  conversions: number;
}

export default function EvangelismPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State management
  const [activeTab, setActiveTab] = useState<'harvest' | 'outreach' | 'territories'>('harvest');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [selectedRecord, setSelectedRecord] = useState<HarvestRecord | OutreachActivity | Territory | null>(null);
  const [loading, setLoading] = useState(false);
  const [harvestRecords, setHarvestRecords] = useState<HarvestRecord[]>([]);
  const [outreachActivities, setOutreachActivities] = useState<OutreachActivity[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [pageHarvest, setPageHarvest] = useState(1);
  const [pageOutreach, setPageOutreach] = useState(1);
  const [pageTerritories, setPageTerritories] = useState(1);
  const [pageSizeHarvest, setPageSizeHarvest] = useState(6);
  const [pageSizeOutreach, setPageSizeOutreach] = useState(6);
  const [pageSizeTerritories, setPageSizeTerritories] = useState(6);
  const [sortHarvest, setSortHarvest] = useState<'name' | 'dateConverted' | 'status'>('dateConverted');
  const [sortHarvestDir, setSortHarvestDir] = useState<'asc' | 'desc'>('desc');
  const [sortOutreach, setSortOutreach] = useState<'date' | 'name' | 'status'>('date');
  const [sortOutreachDir, setSortOutreachDir] = useState<'asc' | 'desc'>('desc');
  const [sortTerritory, setSortTerritory] = useState<'name' | 'coverage' | 'conversions'>('coverage');
  const [sortTerritoryDir, setSortTerritoryDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Role-based permissions
  const userRole = session?.user?.role || 'MEMBER';
  const isAdmin = userRole === 'ADMIN';
  const isLeader = userRole === 'LEADER';
  const canManage = isAdmin || isLeader;

  const emptyHarvest: HarvestRecord = { id: '', name: '', phone: '', email: '', address: '', gender: 'male', dateConverted: new Date().toISOString().slice(0,10), leadBy: '', followUpStatus: 'pending', notes: '', territory: '', nextFollowUp: '' };
  const emptyOutreach: OutreachActivity = { id: '', name: '', type: 'crusade', location: '', date: new Date().toISOString().slice(0,10), teamLeader: '', teamMembers: [], conversions: 0, contactsMade: 0, booksDistributed: 0, status: 'planned', notes: '' };
  const emptyTerritory: Territory = { id: '', name: '', type: 'residential', assignedTo: '', coverage: 0, households: 0, contactsMade: 0, conversions: 0 };
  const [harvestForm, setHarvestForm] = useState<HarvestRecord>(emptyHarvest);
  const [outreachForm, setOutreachForm] = useState<OutreachActivity>(emptyOutreach);
  const [territoryForm, setTerritoryForm] = useState<Territory>(emptyTerritory);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <Loading />;
  }

  if (!session) {
    return null;
  }

  // Mock data for demonstration
  const mockHarvestRecords: HarvestRecord[] = [
    {
      id: '1',
      name: 'John Adesanya',
      phone: '+234 801 234 5678',
      email: 'john.adesanya@email.com',
      address: 'Block 5, Flat 12, Ikeja Housing Estate',
      age: 28,
      gender: 'male',
      dateConverted: '2024-07-15',
      leadBy: 'Pastor Emmanuel',
      followUpStatus: 'contacted',
      notes: 'Very interested in baptism. Needs follow-up on discipleship.',
      territory: 'Ikeja Central',
      nextFollowUp: '2024-08-20'
    },
    {
      id: '2',
      name: 'Mary Okafor',
      phone: '+234 803 456 7890',
      address: 'No. 15 Adeniran Street, Surulere',
      age: 35,
      gender: 'female',
      dateConverted: '2024-07-20',
      leadBy: 'Sister Grace',
      followUpStatus: 'baptized',
      notes: 'Baptized on 2024-08-01. Now attending new members class.',
      territory: 'Surulere West'
    }
  ];

  const mockOutreachActivities: OutreachActivity[] = [
    {
      id: '1',
      name: 'Campus Crusade - University of Lagos',
      type: 'campus',
      location: 'UNILAG Main Campus',
      date: '2024-08-25',
      teamLeader: 'Brother David',
      teamMembers: ['Sister Joy', 'Brother Paul', 'Sister Ruth'],
      conversions: 15,
      contactsMade: 120,
      booksDistributed: 80,
      status: 'completed',
      notes: 'Great response from students. Many showed interest in follow-up.'
    },
    {
      id: '2',
      name: 'Alaba Market Outreach',
      type: 'market',
      location: 'Alaba International Market',
      date: '2024-08-30',
      teamLeader: 'Pastor Matthew',
      teamMembers: ['Brother John', 'Sister Peace'],
      conversions: 0,
      contactsMade: 0,
      booksDistributed: 0,
      status: 'planned'
    }
  ];

  const mockTerritories: Territory[] = [
    {
      id: '1',
      name: 'Ikeja Central',
      type: 'residential',
      assignedTo: 'Pastor Emmanuel',
      coverage: 75,
      lastVisited: '2024-08-10',
      households: 450,
      contactsMade: 120,
      conversions: 8
    },
    {
      id: '2',
      name: 'Surulere West',
      type: 'residential',
      assignedTo: 'Sister Grace',
      coverage: 60,
      lastVisited: '2024-08-05',
      households: 320,
      contactsMade: 95,
      conversions: 5
    }
  ];

  useEffect(() => {
    setHarvestRecords(mockHarvestRecords);
    setOutreachActivities(mockOutreachActivities);
    setTerritories(mockTerritories);
  }, []);

  const getFilteredHarvestRecords = () => {
    return harvestRecords.filter(record => {
      const matchesSearch = record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           record.phone.includes(searchTerm) ||
                           record.leadBy.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || record.followUpStatus === filterStatus;
      return matchesSearch && matchesStatus;
    });
  };

  const getFilteredOutreachActivities = () => {
    return outreachActivities.filter(activity => {
      const matchesSearch = activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           activity.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           activity.teamLeader.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || activity.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  };

  const getFilteredTerritories = () => {
    return territories.filter(territory => {
      const matchesSearch = territory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           territory.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  };

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'baptized': return 'bg-green-100 text-green-800';
      case 'integrated': return 'bg-purple-100 text-purple-800';
      case 'planned': return 'bg-gray-100 text-gray-800';
      case 'ongoing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <ClockIcon className="w-4 h-4" />;
      case 'contacted': return <ChatBubbleLeftRightIcon className="w-4 h-4" />;
      case 'baptized': return <CheckCircleIcon className="w-4 h-4" />;
      case 'integrated': return <AcademicCapIcon className="w-4 h-4" />;
      case 'completed': return <CheckCircleIcon className="w-4 h-4" />;
      default: return <ClockIcon className="w-4 h-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'crusade': return <StarIcon className="w-5 h-5" />;
      case 'door-to-door': return <HomeIcon className="w-5 h-5" />;
      case 'street': return <GlobeAltIcon className="w-5 h-5" />;
      case 'campus': return <AcademicCapIcon className="w-5 h-5" />;
      case 'hospital': return <HeartIcon className="w-5 h-5" />;
      case 'market': return <BuildingOfficeIcon className="w-5 h-5" />;
      default: return <MapPinIcon className="w-5 h-5" />;
    }
  };

  const sortArray = <T,>(arr: T[], compare: (a:T,b:T)=>number) => [...arr].sort(compare);
  const paginate = <T,>(arr: T[], page:number, size:number) => arr.slice((page-1)*size, page*size);

  const processedHarvest = useMemo(()=>{
    const filtered = getFilteredHarvestRecords();
    const sorted = sortArray(filtered,(a,b)=>{
      let r=0; if (sortHarvest==='name') r=a.name.localeCompare(b.name); if (sortHarvest==='dateConverted') r=new Date(a.dateConverted).getTime()-new Date(b.dateConverted).getTime(); if (sortHarvest==='status') r=a.followUpStatus.localeCompare(b.followUpStatus); return sortHarvestDir==='asc'?r:-r;});
    return { total: sorted.length, data: paginate(sorted,pageHarvest,pageSizeHarvest)};
  },[harvestRecords,searchTerm,filterStatus,sortHarvest,sortHarvestDir,pageHarvest,pageSizeHarvest]);
  const processedOutreach = useMemo(()=>{
    const filtered = getFilteredOutreachActivities();
    const sorted = sortArray(filtered,(a,b)=>{let r=0; if (sortOutreach==='name') r=a.name.localeCompare(b.name); if (sortOutreach==='date') r=new Date(a.date).getTime()-new Date(b.date).getTime(); if (sortOutreach==='status') r=a.status.localeCompare(b.status); return sortOutreachDir==='asc'?r:-r;});
    return { total: sorted.length, data: paginate(sorted,pageOutreach,pageSizeOutreach)};
  },[outreachActivities,searchTerm,filterStatus,sortOutreach,sortOutreachDir,pageOutreach,pageSizeOutreach]);
  const processedTerritories = useMemo(()=>{
    const filtered = getFilteredTerritories();
    const sorted = sortArray(filtered,(a,b)=>{let r=0; if (sortTerritory==='name') r=a.name.localeCompare(b.name); if (sortTerritory==='coverage') r=a.coverage-b.coverage; if (sortTerritory==='conversions') r=a.conversions-b.conversions; return sortTerritoryDir==='asc'?r:-r;});
    return { total: sorted.length, data: paginate(sorted,pageTerritories,pageSizeTerritories)};
  },[territories,searchTerm,sortTerritory,sortTerritoryDir,pageTerritories,pageSizeTerritories]);

  const toggleSelect = (id:string) => setSelectedIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  const bulkDelete = () => {
    if (activeTab==='harvest') setHarvestRecords(prev=>prev.filter(r=>!selectedIds.includes(r.id)));
    else if (activeTab==='outreach') setOutreachActivities(prev=>prev.filter(r=>!selectedIds.includes(r.id)));
    else setTerritories(prev=>prev.filter(r=>!selectedIds.includes(r.id)));
    setSelectedIds([]);
  };
  const openDetail = (rec:any)=>{ setSelectedRecord(rec); setShowDetailModal(true); };
  const openAdd = ()=>{ setFormMode('add'); setSelectedRecord(null); if(activeTab==='harvest') setHarvestForm({...emptyHarvest,id:''}); if(activeTab==='outreach') setOutreachForm({...emptyOutreach,id:''}); if(activeTab==='territories') setTerritoryForm({...emptyTerritory,id:''}); setShowFormModal(true); };
  const openEdit = (rec:any)=>{ setFormMode('edit'); setSelectedRecord(rec); if('followUpStatus' in rec) setHarvestForm(rec); else if('teamLeader' in rec) setOutreachForm(rec); else setTerritoryForm(rec); setShowFormModal(true); };
  const saveForm = () => { if(activeTab==='harvest'){ if(formMode==='add') setHarvestRecords(p=>[{...harvestForm,id:Date.now().toString()},...p]); else setHarvestRecords(p=>p.map(r=>r.id===harvestForm.id?harvestForm:r)); } else if(activeTab==='outreach'){ if(formMode==='add') setOutreachActivities(p=>[{...outreachForm,id:Date.now().toString()},...p]); else setOutreachActivities(p=>p.map(r=>r.id===outreachForm.id?outreachForm:r)); } else { if(formMode==='add') setTerritories(p=>[{...territoryForm,id:Date.now().toString()},...p]); else setTerritories(p=>p.map(r=>r.id===territoryForm.id?territoryForm:r)); } setShowFormModal(false); };
  const deleteRecord = (id:string)=>{ if(activeTab==='harvest') setHarvestRecords(p=>p.filter(r=>r.id!==id)); else if(activeTab==='outreach') setOutreachActivities(p=>p.filter(r=>r.id!==id)); else setTerritories(p=>p.filter(r=>r.id!==id)); };
  const updateStatus = (id:string,status:string)=>{ if(activeTab==='harvest') setHarvestRecords(p=>p.map(r=>r.id===id?{...r,followUpStatus:status as any}:r)); else if(activeTab==='outreach') setOutreachActivities(p=>p.map(r=>r.id===id?{...r,status:status as any}:r)); };
  const exportCSV = () => { let headers:string[]=[]; let rows:string[][]=[]; if(activeTab==='harvest'){ headers=['Name','Phone','Email','Address','DateConverted','LedBy','Status']; rows=harvestRecords.map(r=>[r.name,r.phone,r.email||'',r.address,r.dateConverted,r.leadBy,r.followUpStatus]); } else if(activeTab==='outreach'){ headers=['Name','Type','Location','Date','Leader','Conversions','Contacts','Books','Status']; rows=outreachActivities.map(a=>[a.name,a.type,a.location,a.date,a.teamLeader,a.conversions.toString(),a.contactsMade.toString(),a.booksDistributed.toString(),a.status]); } else { headers=['Name','Type','AssignedTo','Coverage','Households','Contacts','Conversions']; rows=territories.map(t=>[t.name,t.type,t.assignedTo,t.coverage.toString(),t.households.toString(),t.contactsMade.toString(),t.conversions.toString()]); } const csv=[headers.join(','),...rows.map(r=>r.map(f=>`"${f.replace(/"/g,'""')}"`).join(','))].join('\n'); const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`${activeTab}.csv`; a.click(); URL.revokeObjectURL(url); };

  // Reset selection & pagination when switching tabs
  useEffect(()=>{ setSelectedIds([]); },[activeTab]);

  return (
  <>
  <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Evangelism & Harvest
              </h2>
              <p className="text-gray-600">
                Track evangelism activities, harvest records, and outreach programs.
              </p>
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-3">
                <button onClick={openAdd} className="bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white px-6 py-3 rounded-xl font-medium flex items-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-xl">
                  <PlusIcon className="w-5 h-5" />
                  <span>New {activeTab === 'harvest' ? 'Harvest Record' : activeTab === 'outreach' ? 'Outreach' : 'Territory'}</span>
                </button>
                <button onClick={exportCSV} className="bg-white border border-red-200 text-red-600 hover:bg-red-50 px-5 py-3 rounded-xl font-medium transition-colors">Export CSV</button>
                {selectedIds.length>0 && (
                  <button onClick={bulkDelete} className="bg-red-100 text-red-700 hover:bg-red-200 px-5 py-3 rounded-xl font-medium transition-colors">Delete ({selectedIds.length})</button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl">
                <HeartIcon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Harvest</p>
                <p className="text-2xl font-bold text-gray-900">{harvestRecords.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl">
                <MapPinIcon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Outreaches</p>
                <p className="text-2xl font-bold text-gray-900">
                  {outreachActivities.filter(a => a.status === 'ongoing' || a.status === 'planned').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-r from-purple-500 to-violet-600 rounded-xl">
                <UserGroupIcon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Territories</p>
                <p className="text-2xl font-bold text-gray-900">{territories.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-xl">
                <CheckCircleIcon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Baptized</p>
                <p className="text-2xl font-bold text-gray-900">
                  {harvestRecords.filter(r => r.followUpStatus === 'baptized' || r.followUpStatus === 'integrated').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {['harvest', 'outreach', 'territories'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab
                      ? 'border-red-500 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab === 'harvest' && (
                    <div className="flex items-center space-x-2">
                      <HeartIcon className="w-5 h-5" />
                      <span>Harvest Records</span>
                    </div>
                  )}
                  {tab === 'outreach' && (
                    <div className="flex items-center space-x-2">
                      <MapPinIcon className="w-5 h-5" />
                      <span>Outreach Activities</span>
                    </div>
                  )}
                  {tab === 'territories' && (
                    <div className="flex items-center space-x-2">
                      <GlobeAltIcon className="w-5 h-5" />
                      <span>Territories</span>
                    </div>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
              <div className="relative">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="pl-4 pr-8 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="all">All Status</option>
                  {activeTab === 'harvest' && (
                    <>
                      <option value="pending">Pending</option>
                      <option value="contacted">Contacted</option>
                      <option value="baptized">Baptized</option>
                      <option value="integrated">Integrated</option>
                    </>
                  )}
                  {activeTab === 'outreach' && (
                    <>
                      <option value="planned">Planned</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </>
                  )}
                </select>
                <FunnelIcon className="w-4 h-4 absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {/* Sort selector */}
              {activeTab==='harvest' && (
                <div className="flex items-center space-x-2">
                  <select value={sortHarvest} onChange={e=>{setSortHarvest(e.target.value as any);}} className="py-2 px-3 border rounded-xl text-sm">
                    <option value="dateConverted">Date</option>
                    <option value="name">Name</option>
                    <option value="status">Status</option>
                  </select>
                  <button onClick={()=>setSortHarvestDir(d=>d==='asc'?'desc':'asc')} className="p-2 border rounded-xl text-sm hover:bg-gray-50">{sortHarvestDir==='asc'?'↑':'↓'}</button>
                </div>
              )}
              {activeTab==='outreach' && (
                <div className="flex items-center space-x-2">
                  <select value={sortOutreach} onChange={e=>{setSortOutreach(e.target.value as any);}} className="py-2 px-3 border rounded-xl text-sm">
                    <option value="date">Date</option>
                    <option value="name">Name</option>
                    <option value="status">Status</option>
                  </select>
                  <button onClick={()=>setSortOutreachDir(d=>d==='asc'?'desc':'asc')} className="p-2 border rounded-xl text-sm hover:bg-gray-50">{sortOutreachDir==='asc'?'↑':'↓'}</button>
                </div>
              )}
              {activeTab==='territories' && (
                <div className="flex items-center space-x-2">
                  <select value={sortTerritory} onChange={e=>{setSortTerritory(e.target.value as any);}} className="py-2 px-3 border rounded-xl text-sm">
                    <option value="coverage">Coverage</option>
                    <option value="name">Name</option>
                    <option value="conversions">Conversions</option>
                  </select>
                  <button onClick={()=>setSortTerritoryDir(d=>d==='asc'?'desc':'asc')} className="p-2 border rounded-xl text-sm hover:bg-gray-50">{sortTerritoryDir==='asc'?'↑':'↓'}</button>
                </div>
              )}
              {/* Page size */}
              <select value={activeTab==='harvest'?pageSizeHarvest:activeTab==='outreach'?pageSizeOutreach:pageSizeTerritories}
                      onChange={e=>{const v=parseInt(e.target.value)||6; if(activeTab==='harvest'){setPageSizeHarvest(v); setPageHarvest(1);} else if(activeTab==='outreach'){setPageSizeOutreach(v); setPageOutreach(1);} else {setPageSizeTerritories(v); setPageTerritories(1);} }}
                      className="py-2 px-3 border rounded-xl text-sm">
                <option value={6}>6</option>
                <option value={12}>12</option>
                <option value={24}>24</option>
              </select>
              {/* Select All on current page */}
              <div className="flex items-center space-x-1 text-sm">
                <input type="checkbox" className="w-4 h-4" onChange={e=>{
                  const ids = activeTab==='harvest'?processedHarvest.data.map(r=>r.id):activeTab==='outreach'?processedOutreach.data.map(r=>r.id):processedTerritories.data.map(r=>r.id);
                  if(e.target.checked){ setSelectedIds(prev=>Array.from(new Set([...prev,...ids])));} else { setSelectedIds(prev=>prev.filter(id=>!ids.includes(id))); }
                }} checked={(()=>{const pageIds=activeTab==='harvest'?processedHarvest.data.map(r=>r.id):activeTab==='outreach'?processedOutreach.data.map(r=>r.id):processedTerritories.data.map(r=>r.id); return pageIds.every(id=>selectedIds.includes(id)) && pageIds.length>0;})()} />
                <span>Select Page</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-red-100 text-red-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Squares2X2Icon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-red-100 text-red-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Bars3BottomLeftIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 min-h-[600px]">
          {/* Harvest Records Tab */}
          {activeTab === 'harvest' && (
            <div className="p-6">
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {processedHarvest.data.map((record) => (
                    <div
                      key={record.id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <input type="checkbox" className="w-4 h-4" checked={selectedIds.includes(record.id)} onChange={()=>toggleSelect(record.id)} />
                          <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-600 rounded-full flex items-center justify-center">
                            <UserIcon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{record.name}</h3>
                            <p className="text-sm text-gray-500">{record.age ? `${record.age} years` : 'Age not specified'}</p>
                          </div>
                        </div>
                        <select value={record.followUpStatus} onChange={e=>updateStatus(record.id,e.target.value)} className="text-xs px-2 py-1 rounded-full border bg-white">
                          <option value="pending">Pending</option>
                          <option value="contacted">Contacted</option>
                          <option value="baptized">Baptized</option>
                          <option value="integrated">Integrated</option>
                        </select>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <PhoneIcon className="w-4 h-4 mr-2" />
                          {record.phone}
                        </div>
                        {record.email && (
                          <div className="flex items-center text-sm text-gray-600">
                            <EnvelopeIcon className="w-4 h-4 mr-2" />
                            {record.email}
                          </div>
                        )}
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPinIcon className="w-4 h-4 mr-2" />
                          {record.address}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          Converted: {new Date(record.dateConverted).toLocaleDateString()}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <UserIcon className="w-4 h-4 mr-2" />
                          Led by: {record.leadBy}
                        </div>
                      </div>

                      {record.notes && (
                        <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
                          {record.notes}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex space-x-2">
                          <button onClick={()=>{ setSelectedRecord(record); setShowDetailModal(true); }} className="text-red-600 hover:text-red-700 text-sm font-medium">Details</button>
                          {canManage && <button onClick={()=>openEdit(record)} className="text-gray-500 hover:text-gray-700 text-sm">Edit</button>}
                        </div>
                        {canManage && <button onClick={()=>deleteRecord(record.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {processedHarvest.data.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center space-x-4">
                        <input type="checkbox" className="w-4 h-4" checked={selectedIds.includes(record.id)} onChange={()=>toggleSelect(record.id)} />
                        <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-600 rounded-full flex items-center justify-center">
                          <UserIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{record.name}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{record.phone}</span>
                            <span>Led by: {record.leadBy}</span>
                            <span>Converted: {new Date(record.dateConverted).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <select value={record.followUpStatus} onChange={e=>updateStatus(record.id,e.target.value)} className="text-xs px-2 py-1 rounded-full border bg-white">
                          <option value="pending">Pending</option>
                          <option value="contacted">Contacted</option>
                          <option value="baptized">Baptized</option>
                          <option value="integrated">Integrated</option>
                        </select>
                        <button onClick={()=>{ setSelectedRecord(record); setShowDetailModal(true); }} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><EyeIcon className="w-5 h-5" /></button>
                        {canManage && <button onClick={()=>openEdit(record)} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><PencilIcon className="w-5 h-5" /></button>}
                        {canManage && <button onClick={()=>deleteRecord(record.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><TrashIcon className="w-5 h-5" /></button>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Pagination Harvest */}
              <div className="mt-6 flex items-center justify-between text-sm">
                <div className="text-gray-500">Page {pageHarvest} of {Math.max(1,Math.ceil(processedHarvest.total / pageSizeHarvest))}</div>
                <div className="space-x-2">
                  <button disabled={pageHarvest===1} onClick={()=>setPageHarvest(p=>Math.max(1,p-1))} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
                  <button disabled={pageHarvest>=Math.ceil(processedHarvest.total / pageSizeHarvest)} onClick={()=>setPageHarvest(p=>p+1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          )}

          {/* Outreach Activities Tab */}
          {activeTab === 'outreach' && (
            <div className="p-6">
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {processedOutreach.data.map((activity) => (
                    <div
                      key={activity.id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <input type="checkbox" className="w-4 h-4" checked={selectedIds.includes(activity.id)} onChange={()=>toggleSelect(activity.id)} />
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                            {getTypeIcon(activity.type)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{activity.name}</h3>
                            <p className="text-sm text-gray-500 capitalize">{activity.type}</p>
                          </div>
                        </div>
                        <select value={activity.status} onChange={e=>updateStatus(activity.id,e.target.value)} className="text-xs px-2 py-1 rounded-full border bg-white">
                          <option value="planned">Planned</option>
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPinIcon className="w-4 h-4 mr-2" />
                          {activity.location}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          {new Date(activity.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <UserIcon className="w-4 h-4 mr-2" />
                          Led by: {activity.teamLeader}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <UserGroupIcon className="w-4 h-4 mr-2" />
                          Team: {activity.teamMembers.length} members
                        </div>
                      </div>

                      {activity.status === 'completed' && (
                        <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-green-50 rounded-lg">
                          <div className="text-center">
                            <p className="text-lg font-bold text-green-600">{activity.conversions}</p>
                            <p className="text-xs text-gray-600">Conversions</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-bold text-green-600">{activity.contactsMade}</p>
                            <p className="text-xs text-gray-600">Contacts</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-bold text-green-600">{activity.booksDistributed}</p>
                            <p className="text-xs text-gray-600">Books</p>
                          </div>
                        </div>
                      )}

                      {activity.notes && (
                        <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
                          {activity.notes}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex space-x-2">
                          <button onClick={()=>{ setSelectedRecord(activity); setShowDetailModal(true); }} className="text-blue-600 hover:text-blue-700 text-sm font-medium">Details</button>
                          {canManage && <button onClick={()=>openEdit(activity)} className="text-gray-500 hover:text-gray-700 text-sm">Edit</button>}
                        </div>
                        {canManage && <button onClick={()=>deleteRecord(activity.id)} className="text-xs text-blue-500 hover:text-blue-700">Delete</button>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {processedOutreach.data.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center space-x-4">
                        <input type="checkbox" className="w-4 h-4" checked={selectedIds.includes(activity.id)} onChange={()=>toggleSelect(activity.id)} />
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                          {getTypeIcon(activity.type)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{activity.name}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{activity.location}</span>
                            <span>Team Leader: {activity.teamLeader}</span>
                            <span>{new Date(activity.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {activity.status === 'completed' && (
                          <div className="flex items-center space-x-2 text-sm">
                            <span className="text-green-600 font-medium">{activity.conversions} conversions</span>
                          </div>
                        )}
                        <select value={activity.status} onChange={e=>updateStatus(activity.id,e.target.value)} className="text-xs px-2 py-1 rounded-full border bg-white">
                          <option value="planned">Planned</option>
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button onClick={()=>{ setSelectedRecord(activity); setShowDetailModal(true); }} className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><EyeIcon className="w-5 h-5" /></button>
                        {canManage && <button onClick={()=>openEdit(activity)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><PencilIcon className="w-5 h-5" /></button>}
                        {canManage && <button onClick={()=>deleteRecord(activity.id)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><TrashIcon className="w-5 h-5" /></button>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Pagination Outreach */}
              <div className="mt-6 flex items-center justify-between text-sm">
                <div className="text-gray-500">Page {pageOutreach} of {Math.max(1,Math.ceil(processedOutreach.total / pageSizeOutreach))}</div>
                <div className="space-x-2">
                  <button disabled={pageOutreach===1} onClick={()=>setPageOutreach(p=>Math.max(1,p-1))} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
                  <button disabled={pageOutreach>=Math.ceil(processedOutreach.total / pageSizeOutreach)} onClick={()=>setPageOutreach(p=>p+1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          )}

          {/* Territories Tab */}
          {activeTab === 'territories' && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {processedTerritories.data.map((territory) => (
                  <div
                    key={territory.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
      <input type="checkbox" className="w-4 h-4" checked={selectedIds.includes(territory.id)} onChange={()=>toggleSelect(territory.id)} />
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-violet-600 rounded-full flex items-center justify-center">
                          <GlobeAltIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{territory.name}</h3>
                          <p className="text-sm text-gray-500 capitalize">{territory.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-purple-600">{territory.coverage}%</p>
                        <p className="text-xs text-gray-500">Coverage</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <UserIcon className="w-4 h-4 mr-2" />
                        Assigned to: {territory.assignedTo}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <HomeIcon className="w-4 h-4 mr-2" />
                        {territory.households} households
                      </div>
                      {territory.lastVisited && (
                        <div className="flex items-center text-sm text-gray-600">
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          Last visited: {new Date(territory.lastVisited).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <p className="text-lg font-bold text-blue-600">{territory.contactsMade}</p>
                        <p className="text-xs text-gray-600">Contacts Made</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <p className="text-lg font-bold text-green-600">{territory.conversions}</p>
                        <p className="text-xs text-gray-600">Conversions</p>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-violet-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${territory.coverage}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex space-x-2">
                        <button onClick={()=>{ setSelectedRecord(territory); setShowDetailModal(true); }} className="text-purple-600 hover:text-purple-700 text-sm font-medium">Details</button>
                        {canManage && <button onClick={()=>openEdit(territory)} className="text-gray-500 hover:text-gray-700 text-sm">Edit</button>}
                      </div>
                      {canManage && <button onClick={()=>deleteRecord(territory.id)} className="text-xs text-purple-600 hover:text-purple-800">Delete</button>}
                    </div>
                  </div>
                ))}
              </div>
              {/* Pagination Territories */}
              <div className="mt-6 flex items-center justify-between text-sm">
                <div className="text-gray-500">Page {pageTerritories} of {Math.max(1,Math.ceil(processedTerritories.total / pageSizeTerritories))}</div>
                <div className="space-x-2">
                  <button disabled={pageTerritories===1} onClick={()=>setPageTerritories(p=>Math.max(1,p-1))} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
                  <button disabled={pageTerritories>=Math.ceil(processedTerritories.total / pageSizeTerritories)} onClick={()=>setPageTerritories(p=>p+1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
    {showDetailModal && selectedRecord && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 relative">
          <button onClick={()=>setShowDetailModal(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
            <h3 className="text-xl font-semibold mb-4">Details</h3>
            <pre className="text-xs bg-gray-100 rounded-lg p-4 max-h-96 overflow-auto">{JSON.stringify(selectedRecord,null,2)}</pre>
            <div className="mt-4 flex justify-end space-x-2">
              <button onClick={()=>{openEdit(selectedRecord); setShowDetailModal(false);}} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm">Edit</button>
              <button onClick={()=>setShowDetailModal(false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm">Close</button>
            </div>
        </div>
      </div>
    )}
    {showFormModal && (
      <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 overflow-y-auto">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 relative">
          <button onClick={()=>setShowFormModal(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
          <h3 className="text-xl font-semibold mb-4">{formMode==='add'?'Add':'Edit'} {activeTab==='harvest'?'Harvest Record':activeTab==='outreach'?'Outreach Activity':'Territory'}</h3>
          {activeTab==='harvest' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Name" value={harvestForm.name} onChange={e=>setHarvestForm(f=>({...f,name:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input placeholder="Phone" value={harvestForm.phone} onChange={e=>setHarvestForm(f=>({...f,phone:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input placeholder="Email" value={harvestForm.email} onChange={e=>setHarvestForm(f=>({...f,email:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input placeholder="Address" value={harvestForm.address} onChange={e=>setHarvestForm(f=>({...f,address:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input type="date" value={harvestForm.dateConverted} onChange={e=>setHarvestForm(f=>({...f,dateConverted:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input placeholder="Led By" value={harvestForm.leadBy} onChange={e=>setHarvestForm(f=>({...f,leadBy:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <select value={harvestForm.followUpStatus} onChange={e=>setHarvestForm(f=>({...f,followUpStatus:e.target.value as any}))} className="px-3 py-2 border rounded-lg">
                <option value="pending">Pending</option><option value="contacted">Contacted</option><option value="baptized">Baptized</option><option value="integrated">Integrated</option>
              </select>
              <input placeholder="Territory" value={harvestForm.territory||''} onChange={e=>setHarvestForm(f=>({...f,territory:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <textarea placeholder="Notes" value={harvestForm.notes} onChange={e=>setHarvestForm(f=>({...f,notes:e.target.value}))} className="px-3 py-2 border rounded-lg md:col-span-2" />
            </div>
          )}
          {activeTab==='outreach' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Name" value={outreachForm.name} onChange={e=>setOutreachForm(f=>({...f,name:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <select value={outreachForm.type} onChange={e=>setOutreachForm(f=>({...f,type:e.target.value as any}))} className="px-3 py-2 border rounded-lg">
                <option value="crusade">Crusade</option><option value="door-to-door">Door-to-door</option><option value="street">Street</option><option value="campus">Campus</option><option value="hospital">Hospital</option><option value="market">Market</option><option value="other">Other</option>
              </select>
              <input placeholder="Location" value={outreachForm.location} onChange={e=>setOutreachForm(f=>({...f,location:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input type="date" value={outreachForm.date} onChange={e=>setOutreachForm(f=>({...f,date:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input placeholder="Team Leader" value={outreachForm.teamLeader} onChange={e=>setOutreachForm(f=>({...f,teamLeader:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input placeholder="Team Members (comma separated)" value={outreachForm.teamMembers.join(', ')} onChange={e=>setOutreachForm(f=>({...f,teamMembers:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)}))} className="px-3 py-2 border rounded-lg md:col-span-2" />
              <div className="flex space-x-2">
                <input type="number" placeholder="Conversions" value={outreachForm.conversions} onChange={e=>setOutreachForm(f=>({...f,conversions:parseInt(e.target.value)||0}))} className="px-3 py-2 border rounded-lg w-1/3" />
                <input type="number" placeholder="Contacts" value={outreachForm.contactsMade} onChange={e=>setOutreachForm(f=>({...f,contactsMade:parseInt(e.target.value)||0}))} className="px-3 py-2 border rounded-lg w-1/3" />
                <input type="number" placeholder="Books" value={outreachForm.booksDistributed} onChange={e=>setOutreachForm(f=>({...f,booksDistributed:parseInt(e.target.value)||0}))} className="px-3 py-2 border rounded-lg w-1/3" />
              </div>
              <select value={outreachForm.status} onChange={e=>setOutreachForm(f=>({...f,status:e.target.value as any}))} className="px-3 py-2 border rounded-lg">
                <option value="planned">Planned</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
              </select>
              <textarea placeholder="Notes" value={outreachForm.notes} onChange={e=>setOutreachForm(f=>({...f,notes:e.target.value}))} className="px-3 py-2 border rounded-lg md:col-span-2" />
            </div>
          )}
          {activeTab==='territories' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Name" value={territoryForm.name} onChange={e=>setTerritoryForm(f=>({...f,name:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <select value={territoryForm.type} onChange={e=>setTerritoryForm(f=>({...f,type:e.target.value as any}))} className="px-3 py-2 border rounded-lg">
                <option value="residential">Residential</option><option value="commercial">Commercial</option><option value="campus">Campus</option><option value="rural">Rural</option><option value="urban">Urban</option>
              </select>
              <input placeholder="Assigned To" value={territoryForm.assignedTo} onChange={e=>setTerritoryForm(f=>({...f,assignedTo:e.target.value}))} className="px-3 py-2 border rounded-lg" />
              <input type="number" placeholder="Coverage %" value={territoryForm.coverage} onChange={e=>setTerritoryForm(f=>({...f,coverage:Math.min(100,Math.max(0,parseInt(e.target.value)||0))}))} className="px-3 py-2 border rounded-lg" />
              <input type="number" placeholder="Households" value={territoryForm.households} onChange={e=>setTerritoryForm(f=>({...f,households:parseInt(e.target.value)||0}))} className="px-3 py-2 border rounded-lg" />
              <input type="number" placeholder="Contacts Made" value={territoryForm.contactsMade} onChange={e=>setTerritoryForm(f=>({...f,contactsMade:parseInt(e.target.value)||0}))} className="px-3 py-2 border rounded-lg" />
              <input type="number" placeholder="Conversions" value={territoryForm.conversions} onChange={e=>setTerritoryForm(f=>({...f,conversions:parseInt(e.target.value)||0}))} className="px-3 py-2 border rounded-lg" />
            </div>
          )}
          <div className="mt-6 flex justify-end space-x-3">
            <button onClick={()=>setShowFormModal(false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
            <button onClick={saveForm} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">{formMode==='add'?'Create':'Save Changes'}</button>
          </div>
        </div>
      </div>
    )}
  </>
  );
}
