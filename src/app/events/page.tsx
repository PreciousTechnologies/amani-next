'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  StarIcon,
  ShareIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  Bars3BottomLeftIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline';
import {
  StarIcon as StarIconSolid,
  CalendarIcon as CalendarIconSolid,
} from '@heroicons/react/24/solid';

type EventCard = {
  id: number;
  title: string;
  description?: string;
  date: string;
  time: string;
  endTime: string;
  location: string;
  organizer?: string;
  category: string;
  attendees: number;
  maxAttendees: number;
  status: 'confirmed'|'pending'|'draft'|'cancelled';
  priority: 'high'|'medium'|'low';
  tags: string[];
  isRecurring?: boolean;
  isFeatured?: boolean;
  posterUrl?: string;
};

const categories = ['All', 'Worship', 'Education', 'Outreach', 'Music', 'Workshop', 'Training'];
const statusFilters = ['All', 'confirmed', 'pending', 'draft', 'cancelled'];
const priorityFilters = ['All', 'high', 'medium', 'low'];

export default function EventsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState<EventCard[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventCard[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [rsvpStatuses, setRsvpStatuses] = useState<{[key: number]: 'going' | 'maybe' | 'not-going' | null}>({});

  // Get user role for permission checks
  const userRole = session?.user?.role || 'MEMBER';
  const canManageEvents = userRole === 'ADMIN' || userRole === 'LEADER';
  const isMember = userRole === 'MEMBER';

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    // load events from API
    const load = async () => {
      try {
        const res = await fetch('/api/events?upcoming=true&limit=100');
        const j = await res.json();
        if (res.ok && j?.data?.events) {
          const mapped: EventCard[] = (j.data.events as any[]).map(ev => ({
            id: ev.id,
            title: ev.name,
            description: ev.description || '',
            date: ev.eventDate?.slice(0,10),
            time: '09:00',
            endTime: '12:00',
            location: ev.location,
            organizer: ev.createdBy?.name || 'Organizer',
            category: ev.type || 'Other',
            attendees: (ev.registrations||[]).filter((r:any)=>!r.rsvpStatus || r.rsvpStatus==='going').length,
            maxAttendees: 1000,
            status: 'confirmed',
            priority: 'medium',
            tags: [ev.type||'Event'],
            isRecurring: false,
            isFeatured: false,
            posterUrl: ev.posterUrl || undefined,
          }));
          setEvents(mapped);

          // Initialize RSVP status from DB (user registrations)
          const uid = Number((session as any)?.user?.id);
          if (uid) {
            const initial: {[k:number]: 'going'| 'maybe' | 'not-going'} = {};
            (j.data.events as any[]).forEach((ev:any)=>{
              const reg = (ev?.registrations||[]).find((r:any)=>r.userId === uid);
              if (reg) {
                initial[ev.id] = reg.rsvpStatus === 'maybe' ? 'maybe' : (reg.rsvpStatus === 'not-going' ? 'not-going' : 'going');
              }
            });
            setRsvpStatuses(initial);
          }
        }
      } catch(e){ console.error(e);} 
    };
    load();
  }, [session]);

  useEffect(() => {
    filterEvents();
  }, [searchQuery, selectedCategory, selectedStatus, selectedPriority, events]);

  const filterEvents = () => {
    let filtered = events;

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(event =>
        (event.title || '').toLowerCase().includes(q) ||
        (event.description || '').toLowerCase().includes(q) ||
        (event.organizer || '').toLowerCase().includes(q) ||
        (event.location || '').toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(event => event.category === selectedCategory);
    }

    // Status filter
    if (selectedStatus !== 'All') {
      filtered = filtered.filter(event => event.status === selectedStatus);
    }

    // Priority filter
    if (selectedPriority !== 'All') {
      filtered = filtered.filter(event => event.priority === selectedPriority);
    }

    setFilteredEvents(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'draft': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />;
      case 'medium': return <InformationCircleIcon className="h-4 w-4 text-yellow-500" />;
      case 'low': return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      default: return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Worship': return 'bg-purple-100 text-purple-800';
      case 'Education': return 'bg-blue-100 text-blue-800';
      case 'Outreach': return 'bg-green-100 text-green-800';
      case 'Music': return 'bg-pink-100 text-pink-800';
      case 'Workshop': return 'bg-orange-100 text-orange-800';
      case 'Training': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getAttendancePercentage = (attendees: number, maxAttendees: number) => {
    return (attendees / maxAttendees) * 100;
  };

  const handleRSVP = async (eventId: number, status: 'going' | 'maybe' | 'not-going') => {
    setRsvpStatuses(prev => ({ ...prev, [eventId]: status }));
    try {
      const res = await fetch('/api/events/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to RSVP');
      if (status === 'going' && data.qr) {
        console.log('RSVP QR created:', data.qr.qrCode);
      }
    } catch (e: any) {
      alert(e.message || 'Failed to RSVP');
    }
  };

  // Admin create/edit/delete
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<EventCard|null>(null);
  const [form, setForm] = useState({ name:'', description:'', date:'', time:'09:00', endTime:'12:00', location:'', type:'OTHER' as string, posterUrl:'' });

  const openCreate = () => { setEditing(null); setForm({ name:'', description:'', date:'', time:'09:00', endTime:'12:00', location:'', type:'OTHER', posterUrl:'' }); setShowModal(true); };
  const openEdit = (ev: EventCard) => { setEditing(ev); setForm({ name:ev.title, description:ev.description||'', date:ev.date, time:ev.time, endTime:ev.endTime, location:ev.location, type:ev.category.toUpperCase(), posterUrl:ev.posterUrl||'' }); setShowModal(true); };
  const saveEvent = async () => {
  const payload = { name: form.name, description: form.description, eventDate: new Date(form.date+'T'+form.time+':00').toISOString(), location: form.location, type: form.type, posterUrl: form.posterUrl||undefined };
    try {
      if (editing) {
        const res = await fetch('/api/events', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id: editing.id, ...payload }) });
        if (!res.ok) throw new Error('Update failed');
      } else {
        const res = await fetch('/api/events', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error('Create failed');
      }
      // reload
      const res = await fetch('/api/events?upcoming=true&limit=100');
      const j = await res.json();
      const mapped: EventCard[] = (j.data.events as any[]).map((ev:any)=>(
        {
        id: ev.id,
        title: ev.name,
        description: ev.description||'',
        date: ev.eventDate?.slice(0,10),
        time:'09:00',
        endTime:'12:00',
        location: ev.location,
        organizer: ev.createdBy?.name||'Organizer',
        category: ev.type||'Other',
        attendees: (ev.registrations||[]).length,
        maxAttendees: 1000,
        status:'confirmed',
        priority:'medium',
        tags:[ev.type||'Event'],
        isRecurring:false,
        isFeatured:false,
        posterUrl: ev.posterUrl || undefined,
      }));
      setShowModal(false);
    } catch(e:any){ alert(e.message||'Failed to save'); }
  };
  const deleteEvent = async (ev: EventCard) => {
    if (!confirm(`Delete event "${ev.title}"?`)) return;
    try { const res = await fetch(`/api/events?id=${ev.id}`, { method:'DELETE' }); if(!res.ok) throw new Error('Delete failed'); setEvents(prev=>prev.filter(e=>e.id!==ev.id)); } catch(e:any){ alert(e.message||'Failed to delete'); }
  };

  const getRSVPButtonColor = (status: 'going' | 'maybe' | 'not-going') => {
    switch (status) {
      case 'going': return 'bg-green-600 hover:bg-green-700 text-white';
      case 'maybe': return 'bg-yellow-600 hover:bg-yellow-700 text-white';
      case 'not-going': return 'bg-red-600 hover:bg-red-700 text-white';
      default: return 'bg-gray-200 hover:bg-gray-300 text-gray-700';
    }
  };

  if (status === 'loading') {
    return <Loading />;
  }

  if (!session) {
    return null;
  }

  return (
    <>
    <DashboardLayout 
      title={isMember ? "Church Events" : "Events Management"} 
      subtitle={isMember ? "Browse upcoming events and RSVP to participate" : "Organize and manage church events, services, and activities"}
    >
      <div className="space-y-8">
        {/* Header Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center space-x-4">
            {canManageEvents && (
              <>
                <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl">
                  <PlusIcon className="h-5 w-5" />
                  <span>Create Event</span>
                </button>
                <button className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 border border-gray-200 shadow-sm">
                  <CalendarDaysIcon className="h-5 w-5" />
                  <span>Calendar View</span>
                </button>
              </>
            )}
            {isMember && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl px-6 py-3">
                <div className="flex items-center space-x-2">
                  <InformationCircleIcon className="h-5 w-5 text-blue-600" />
                  <span className="text-blue-800 font-medium">Browse events and RSVP to join</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-all duration-200 ${
                  viewMode === 'grid' 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Squares2X2Icon className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-all duration-200 ${
                  viewMode === 'list' 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Bars3BottomLeftIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                showFilters 
                  ? 'bg-indigo-100 text-indigo-700' 
                  : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
              }`}
            >
              <FunnelIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title, description, organizer, or location..."
              className="block w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 shadow-sm"
            />
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                  >
                    {statusFilters.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>

                {/* Priority Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Priority</label>
                  <select
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                  >
                    {priorityFilters.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between">
          <p className="text-gray-600">
            Showing <span className="font-semibold text-gray-900">{filteredEvents.length}</span> of{' '}
            <span className="font-semibold text-gray-900">{events.length}</span> events
          </p>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>Sort by:</span>
            <select className="border border-gray-200 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option>Date (Newest)</option>
              <option>Date (Oldest)</option>
              <option>Name (A-Z)</option>
              <option>Attendees</option>
            </select>
          </div>
        </div>

        {/* Events Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group"
              >
                {/* Event Image */}
                <div className={`relative h-48 ${ event.posterUrl ? '' : 'bg-gradient-to-r from-indigo-500 to-purple-600' }`}>
                  {event.posterUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="poster" src={event.posterUrl} className="absolute inset-0 w-full h-full object-cover" />
                  )}
                  <div className={`absolute inset-0 ${ event.posterUrl ? 'bg-black/10' : 'bg-black/20' }`}></div>
                  <div className="absolute top-4 left-4 flex items-center space-x-2">
                    {event.isFeatured && (
                      <span className="bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
                        <StarIconSolid className="h-3 w-3" />
                        <span>Featured</span>
                      </span>
                    )}
                    {event.isRecurring && (
                      <span className="bg-blue-400 text-blue-900 px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
                        <CalendarIconSolid className="h-3 w-3" />
                        <span>Recurring</span>
                      </span>
                    )}
                  </div>
                  <div className="absolute top-4 right-4 flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(event.status)}`}>
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </span>
                    {isMember && rsvpStatuses[event.id] && (
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        rsvpStatuses[event.id] === 'going' ? 'bg-green-400 text-green-900' :
                        rsvpStatuses[event.id] === 'maybe' ? 'bg-yellow-400 text-yellow-900' :
                        'bg-red-400 text-red-900'
                      }`}>
                        ✓ {rsvpStatuses[event.id] === 'going' ? 'Going' :
                           rsvpStatuses[event.id] === 'maybe' ? 'Maybe' : 'Not Going'}
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white text-xl font-bold mb-2 group-hover:text-yellow-200 transition-colors duration-300">
                      {event.title}
                    </h3>
                  </div>
                </div>

                {/* Event Content */}
                <div className="p-6">
                  {/* Event Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-gray-600">
                      <CalendarIcon className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="text-sm">{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <ClockIcon className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="text-sm">{formatTime(event.time)} - {formatTime(event.endTime)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPinIcon className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="text-sm">{event.location}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

                  {/* Category and Priority */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(event.category)}`}>
                      {event.category}
                    </span>
                    <div className="flex items-center space-x-1">
                      {getPriorityIcon(event.priority)}
                      <span className="text-xs text-gray-500 capitalize">{event.priority}</span>
                    </div>
                  </div>

                  {/* Attendance Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Attendance</span>
                      <span className="text-sm text-gray-500">{event.attendees}/{event.maxAttendees}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getAttendancePercentage(event.attendees, event.maxAttendees)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {event.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    {canManageEvents ? (
                      <>
                        <div className="flex items-center space-x-2">
                          <button onClick={()=>router.push(`/events/${event.id}`)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button onClick={()=>openEdit(event)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button onClick={()=>deleteEvent(event)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200">
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-all duration-200">
                            <StarIcon className="h-4 w-4" />
                          </button>
                          <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                            <ShareIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    ) : (
                      /* RSVP Section for Members */
                      <div className="w-full">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">Your RSVP:</span>
                          {rsvpStatuses[event.id] && (
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              rsvpStatuses[event.id] === 'going' ? 'bg-green-100 text-green-800' :
                              rsvpStatuses[event.id] === 'maybe' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {rsvpStatuses[event.id] === 'going' ? 'Going' :
                               rsvpStatuses[event.id] === 'maybe' ? 'Maybe' : 'Not Going'}
                            </span>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleRSVP(event.id, 'going')}
                            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                              rsvpStatuses[event.id] === 'going' 
                                ? getRSVPButtonColor('going')
                                : 'bg-gray-100 hover:bg-green-100 text-gray-700 hover:text-green-800'
                            }`}
                          >
                            Going
                          </button>
                          <button
                            onClick={() => handleRSVP(event.id, 'maybe')}
                            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                              rsvpStatuses[event.id] === 'maybe' 
                                ? getRSVPButtonColor('maybe')
                                : 'bg-gray-100 hover:bg-yellow-100 text-gray-700 hover:text-yellow-800'
                            }`}
                          >
                            Maybe
                          </button>
                          <button
                            onClick={() => handleRSVP(event.id, 'not-going')}
                            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                              rsvpStatuses[event.id] === 'not-going' 
                                ? getRSVPButtonColor('not-going')
                                : 'bg-gray-100 hover:bg-red-100 text-gray-700 hover:text-red-800'
                            }`}
                          >
                            Can't Go
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-200">
              {filteredEvents.map((event) => (
                <div key={event.id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <CalendarIcon className="h-8 w-8 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900 truncate">{event.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getCategoryColor(event.category)}`}>
                            {event.category}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(event.status)}`}>
                            {event.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{event.description}</p>
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <span className="flex items-center">
                            <CalendarIcon className="h-4 w-4 mr-1" />
                            {formatDate(event.date)}
                          </span>
                          <span className="flex items-center">
                            <ClockIcon className="h-4 w-4 mr-1" />
                            {formatTime(event.time)}
                          </span>
                          <span className="flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-1" />
                            {event.location}
                          </span>
                          <span className="flex items-center">
                            <UserGroupIcon className="h-4 w-4 mr-1" />
                            {event.attendees}/{event.maxAttendees}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {canManageEvents ? (
                        <>
                          <button onClick={()=>router.push(`/events/${event.id}`)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                            <EyeIcon className="h-5 w-5" />
                          </button>
                          <button onClick={()=>openEdit(event)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                            <PencilIcon className="h-5 w-5" />
                          </button>
                          <button onClick={()=>deleteEvent(event)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200">
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </>
                      ) : (
                        /* RSVP Buttons for Members in List View */
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleRSVP(event.id, 'going')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              rsvpStatuses[event.id] === 'going' 
                                ? getRSVPButtonColor('going')
                                : 'bg-green-100 hover:bg-green-200 text-green-800'
                            }`}
                          >
                            Going
                          </button>
                          <button
                            onClick={() => handleRSVP(event.id, 'maybe')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              rsvpStatuses[event.id] === 'maybe' 
                                ? getRSVPButtonColor('maybe')
                                : 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
                            }`}
                          >
                            Maybe
                          </button>
                          <button
                            onClick={() => handleRSVP(event.id, 'not-going')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              rsvpStatuses[event.id] === 'not-going' 
                                ? getRSVPButtonColor('not-going')
                                : 'bg-red-100 hover:bg-red-200 text-red-800'
                            }`}
                          >
                            Can't Go
                          </button>
                          {rsvpStatuses[event.id] && (
                            <span className={`ml-3 px-3 py-1 rounded-full text-xs font-semibold ${
                              rsvpStatuses[event.id] === 'going' ? 'bg-green-100 text-green-800' :
                              rsvpStatuses[event.id] === 'maybe' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              Current RSVP: {rsvpStatuses[event.id] === 'going' ? 'Going' :
                                            rsvpStatuses[event.id] === 'maybe' ? 'Maybe' : 'Not Going'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredEvents.length === 0 && (
          <div className="text-center py-16">
            <CalendarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'All' || selectedPriority !== 'All'
                ? 'Try adjusting your filters or search query.'
                : isMember 
                  ? 'No events available at the moment. Check back later for new events to RSVP to.'
                  : 'Create your first event to get started.'}
            </p>
            {canManageEvents && (
              <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 mx-auto">
                <PlusIcon className="h-5 w-5" />
                <span>Create Event</span>
              </button>
            )}
          </div>
        )}
      </div>
  </DashboardLayout>
    {showModal && (
      <div className="fixed inset-0 bg-black/20 z-50 flex items-center justify-center">
        <div className="bg-white rounded-xl border p-6 w-full max-w-lg">
          <h3 className="text-lg font-semibold mb-4">{editing? 'Edit Event':'Create Event'}</h3>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="text-xs text-gray-600">Name</label>
              <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="border rounded-lg px-3 py-2 w-full" />
            </div>
            <div>
              <label className="text-xs text-gray-600">Description</label>
              <textarea value={form.description} onChange={e=>setForm({...form, description:e.target.value})} className="border rounded-lg px-3 py-2 w-full" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-600">Date</label>
                <input type="date" value={form.date} onChange={e=>setForm({...form, date:e.target.value})} className="border rounded-lg px-3 py-2 w-full" />
              </div>
              <div>
                <label className="text-xs text-gray-600">Start time</label>
                <input type="time" value={form.time} onChange={e=>setForm({...form, time:e.target.value})} className="border rounded-lg px-3 py-2 w-full" />
              </div>
              <div>
                <label className="text-xs text-gray-600">End time</label>
                <input type="time" value={form.endTime} onChange={e=>setForm({...form, endTime:e.target.value})} className="border rounded-lg px-3 py-2 w-full" />
              </div>
              <div>
                <label className="text-xs text-gray-600">Location</label>
                <input value={form.location} onChange={e=>setForm({...form, location:e.target.value})} className="border rounded-lg px-3 py-2 w-full" />
              </div>
              <div>
                <label className="text-xs text-gray-600">Type</label>
                <select value={form.type} onChange={e=>setForm({...form, type:e.target.value})} className="border rounded-lg px-3 py-2 w-full">
                  <option value="YOUTH">Youth</option>
                  <option value="HARVEST">Harvest</option>
                  <option value="CHURCH_SERVICE">Church Service</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-600">Poster URL</label>
                <input value={form.posterUrl} onChange={e=>setForm({...form, posterUrl:e.target.value})} placeholder="https://..." className="border rounded-lg px-3 py-2 w-full" />
                <div className="mt-2 text-xs text-gray-500">Or upload an image to store it on the server</div>
                <input type="file" accept="image/*" onChange={async (e)=>{
                  const file = e.target.files?.[0]; if(!file) return;
                  try {
                    const fd = new FormData();
                    fd.append('file', file);
                    const res = await fetch('/api/uploads/event', { method: 'POST', body: fd });
                    const j = await res.json();
                    if (!res.ok || !j?.success) throw new Error(j?.message || 'Upload failed');
                    setForm(f=>({ ...f, posterUrl: j.url }));
                  } catch (err: any) {
                    alert(err?.message || 'Failed to upload image');
                  }
                }} className="mt-2" />
                {form.posterUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.posterUrl} alt="Preview" className="mt-2 h-32 w-full object-cover rounded border" />
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-5">
            <button onClick={()=>setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
            <button onClick={saveEvent} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save</button>
          </div>
        </div>
      </div>
    )}
  </>
  );
}
