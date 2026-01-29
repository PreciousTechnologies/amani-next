"use client";

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Loading from '@/components/Loading';
import ProfileAvatar from '@/components/ProfileAvatar';
import { 
  UsersIcon, 
  PencilIcon, 
  TrashIcon, 
  PlusIcon, 
  CheckCircleIcon, 
  XMarkIcon, 
  Bars3BottomLeftIcon, 
  Squares2X2Icon, 
  EnvelopeIcon, 
  PhoneIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  UserCircleIcon,
  CalendarIcon,
  MapPinIcon,
  ShieldCheckIcon,
  HeartIcon,
  AdjustmentsHorizontalIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

interface ExtendedUser {
  id: string;
  name: string | null;
  firstName?: string | null;
  middleName?: string | null;
  sirName?: string | null;
  email: string | null;
  phone?: string | null;
  age?: number | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  profileImage?: string | null;
  role: 'ADMIN' | 'LEADER' | 'EVANGELIST' | 'MEMBER';
  zone?: {
    name: string;
    id: number;
  } | null;
  createdAt: string;
  _count?: {
    eventRegistrations: number;
    harvests: number;
    createdEvents: number;
  };
}

interface UserFormData {
  id?: string;
  name?: string;
  firstName?: string;
  middleName?: string;
  sirName?: string;
  age?: string;
  gender?: string;
  email: string;
  password?: string;
  confirmPassword?: string;
  phone?: string | null;
  role: 'ADMIN' | 'MEMBER' | 'LEADER' | 'EVANGELIST';
}

// Helper functions
const getFullName = (user: ExtendedUser) => {
  if (user.name) return user.name;
  const parts = [user.firstName, user.middleName, user.sirName].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : 'Unnamed User';
};

const getRoleBadgeClasses = (role: string) => {
  switch (role) {
    case 'ADMIN':
      return 'bg-red-100 text-red-800 border border-red-200';
    case 'LEADER':
      return 'bg-blue-100 text-blue-800 border border-blue-200';
    case 'EVANGELIST':
      return 'bg-purple-100 text-purple-800 border border-purple-200';
    case 'MEMBER':
    default:
      return 'bg-gray-100 text-gray-800 border border-gray-200';
  }
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ExtendedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [genderFilter, setGenderFilter] = useState<string>('ALL');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'role' | 'createdAt'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modal states
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState<ExtendedUser | null>(null);
  const [showDetails, setShowDetails] = useState<ExtendedUser | null>(null);
  const [showBulkActions, setShowBulkActions] = useState(false);
  
  const [form, setForm] = useState<UserFormData>({ 
    firstName: '', 
    middleName: '', 
    sirName: '', 
    age: '', 
    gender: '', 
    email: '', 
    password: '', 
    confirmPassword: '', 
    phone: '', 
    role: 'MEMBER' 
  });

  // Auto-clear messages
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch('/api/members');
      const j = await res.json();
      if (!res.ok) throw new Error(j.message || 'Failed to fetch users');
      setUsers(j.data || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Enhanced filtering with multiple criteria
  const filteredAndSorted = useMemo(() => {
    let result = users.filter(u => {
      const searchMatch = query.trim() === '' || 
        [u.name, u.firstName, u.middleName, u.sirName, u.email, u.phone]
          .some(v => (v || '').toLowerCase().includes(query.trim().toLowerCase()));
      
      const roleMatch = roleFilter === 'ALL' || u.role === roleFilter;
      const genderMatch = genderFilter === 'ALL' || u.gender === genderFilter;
      
      return searchMatch && roleMatch && genderMatch;
    });

    // Sorting
    result.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name || '';
          bValue = b.name || '';
          break;
        case 'email':
          aValue = a.email || '';
          bValue = b.email || '';
          break;
        case 'role':
          aValue = a.role;
          bValue = b.role;
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        default:
          return 0;
      }
      
      const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [users, query, roleFilter, genderFilter, sortBy, sortOrder]);

  // Enhanced role styling
  const getRoleConfig = (role: ExtendedUser['role']) => {
    const configs = {
      'ADMIN': { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: ShieldCheckIcon,
        label: 'Administrator'
      },
      'LEADER': { 
        color: 'bg-blue-100 text-blue-800 border-blue-200', 
        icon: UsersIcon,
        label: 'Leader' 
      },
      'EVANGELIST': { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        icon: HeartIcon,
        label: 'Evangelist' 
      },
      'MEMBER': { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        icon: UserCircleIcon,
        label: 'Member' 
      }
    };
    return configs[role] || configs['MEMBER'];
  };

  const rolePill = (role: ExtendedUser['role']) => {
    const config = getRoleConfig(role);
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const getInitials = (user: ExtendedUser) => {
    const firstName = user.firstName || user.name?.split(' ')[0] || '';
    const lastName = user.sirName || user.name?.split(' ').pop() || '';
    return ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'U';
  };

  // Selection handlers
  const toggleSelection = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const selectAllUsers = () => {
    if (selectedUsers.size === filteredAndSorted.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredAndSorted.map(u => u.id)));
    }
  };

  // Modal handlers with enhanced validation
  const openCreate = () => { 
    setForm({ 
      firstName: '', 
      middleName: '', 
      sirName: '', 
      age: '', 
      gender: '', 
      email: '', 
      password: '', 
      confirmPassword: '', 
      phone: '', 
      role: 'MEMBER' 
    }); 
    setShowCreate(true); 
  };

  const openEdit = (user: ExtendedUser) => { 
    setForm({ 
      id: user.id, 
      firstName: user.firstName || '',
      middleName: user.middleName || '',
      sirName: user.sirName || '',
      age: user.age?.toString() || '',
      gender: user.gender || '',
      name: user.name || '', 
      email: user.email || '', 
      phone: user.phone || '', 
      role: user.role 
    }); 
    setShowEdit(user); 
  };

  const openDetails = (user: ExtendedUser) => {
    setShowDetails(user);
  };

  const validateForm = (): string[] => {
    const errors: string[] = [];
    
    if (!form.email.trim()) errors.push('Email is required');
    if (!form.firstName?.trim() && !form.name?.trim()) errors.push('First name or full name is required');
    
    if (showCreate) {
      if (!form.password?.trim()) errors.push('Password is required');
      if (form.password !== form.confirmPassword) errors.push('Passwords do not match');
      if (form.password && form.password.length < 6) errors.push('Password must be at least 6 characters');
    }
    
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.push('Please enter a valid email address');
    }
    
    if (form.age && (isNaN(Number(form.age)) || Number(form.age) < 1 || Number(form.age) > 120)) {
      errors.push('Please enter a valid age between 1 and 120');
    }
    
    return errors;
  };

  const submitCreate = async () => {
    const errors = validateForm();
    if (errors.length > 0) {
      setError(errors.join(', '));
      return;
    }

    try {
      setBusy(true);
      setError('');
      
      const payload = {
        firstName: form.firstName?.trim(),
        middleName: form.middleName?.trim(),
        sirName: form.sirName?.trim(),
        age: form.age ? parseInt(form.age) : undefined,
        gender: form.gender || undefined,
        email: form.email.trim(),
        password: form.password,
        phone: form.phone?.trim() || undefined,
        role: form.role
      };

      const res = await fetch('/api/users', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || 'Failed to create user');
      
      setShowCreate(false);
      setSuccess('User created successfully!');
      await load();
    } catch (e: any) { 
      setError(e.message || 'Failed to create user'); 
    } finally { 
      setBusy(false);
    }  
  };

  const submitEdit = async () => {
    const errors = validateForm();
    if (errors.length > 0) {
      setError(errors.join(', '));
      return;
    }

    try {
      setBusy(true);
      setError('');
      
      const payload: any = { 
        userId: Number(form.id),
        firstName: form.firstName?.trim(),
        middleName: form.middleName?.trim(),
        sirName: form.sirName?.trim(),
        age: form.age ? parseInt(form.age) : undefined,
        gender: form.gender || undefined,
        name: form.name?.trim(),
        email: form.email.trim(), 
        phone: form.phone?.trim() || undefined 
      };
      
      if (form.password?.trim()) payload.password = form.password;
      
      const res = await fetch('/api/users', { 
        method: 'PATCH', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || 'Failed to update user');
      
      setShowEdit(null);
      setSuccess('User updated successfully!');
      await load();
    } catch (e: any) { 
      setError(e.message || 'Failed to update user'); 
    } finally { 
      setBusy(false);
    }  
  };

  const changeRole = async (user: ExtendedUser, role: ExtendedUser['role']) => {
    try { 
      setBusy(true);
      setError('');
      
      const res = await fetch('/api/users', { 
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ userId: Number(user.id), role }) 
      });
      
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || 'Failed to change role');
      
      setSuccess(`${getFullName(user)}'s role updated to ${role.toLowerCase()}`);
      await load();
    } catch (e: any) { 
      setError(e.message || 'Failed to change role'); 
    } finally { 
      setBusy(false);
    } 
  };

  const deleteUser = async (userId: string) => {
    // Find the user to get their name for confirmation
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    const userName = getFullName(user);
    if (!confirm(`Delete ${userName}? This action cannot be undone.`)) return;
    
    try { 
      setBusy(true);
      setError('');
      
      let res = await fetch('/api/users', { 
        method: 'DELETE', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ userId: Number(userId) }) 
      });
      
      let j = await res.json();
      if (res.status === 409) {
        // Conflict due to related records
        const proceed = confirm(`${j.message || 'Cannot delete user with related records.'}\n\nDo you want to force delete and remove/nullify related records?`);
        if (!proceed) return;
        res = await fetch('/api/users', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: Number(userId), force: true })
        });
        j = await res.json();
      }

      if (!res.ok || !j.success) throw new Error(j.message || 'Failed to delete user');
      
      setSuccess(`${userName} deleted successfully`);
      await load();
    } catch (e: any) { 
      setError(e.message || 'Failed to delete user'); 
    } finally { 
      setBusy(false);
    } 
  };

  const bulkDelete = async () => {
    if (selectedUsers.size === 0) return;
    
    const count = selectedUsers.size;
    if (!confirm(`Delete ${count} selected user(s)? This action cannot be undone.`)) return;
    
    try {
      setBusy(true);
      setError('');
      
      const promises = Array.from(selectedUsers).map(userId => 
        fetch('/api/users', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: Number(userId) })
        })
      );
      
      await Promise.all(promises);
      setSelectedUsers(new Set());
      setSuccess(`${count} user(s) deleted successfully`);
      await load();
    } catch (e: any) {
      setError(e.message || 'Failed to delete users');
    } finally {
      setBusy(false);
    }
  };

  const exportUsers = () => {
    const csvContent = [
      ['Name', 'Email', 'Phone', 'Role', 'Gender', 'Age', 'Zone', 'Joined'],
      ...filteredAndSorted.map(user => [
        getFullName(user),
        user.email || '',
        user.phone || '',
        user.role,
        user.gender || '',
        user.age?.toString() || '',
        user.zone?.name || '',
        new Date(user.createdAt).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `church-members-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout title="User Management" subtitle="Manage church members, leaders, and administrators">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Members</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
              <UsersIcon className="w-8 h-8 text-blue-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Leaders</p>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'LEADER').length}</p>
              </div>
              <ShieldCheckIcon className="w-8 h-8 text-green-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Evangelists</p>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'EVANGELIST').length}</p>
              </div>
              <HeartIcon className="w-8 h-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">New This Month</p>
                <p className="text-2xl font-bold">
                  {users.filter(u => {
                    const created = new Date(u.createdAt);
                    const now = new Date();
                    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <CalendarIcon className="w-8 h-8 text-indigo-200" />
            </div>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center">
              <XMarkIcon className="w-5 h-5 text-red-500 mr-2" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center">
              <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
              <p className="text-green-800">{success}</p>
            </div>
          </div>
        )}

        {/* Enhanced Controls */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 min-w-0">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search by name, email, or phone..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/80 backdrop-blur-sm"
                />
              </div>
              
              <div className="flex gap-2">
                <select
                  value={roleFilter}
                  onChange={e => setRoleFilter(e.target.value)}
                  className="px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                >
                  <option value="ALL">All Roles</option>
                  <option value="ADMIN">Administrators</option>
                  <option value="LEADER">Leaders</option>
                  <option value="EVANGELIST">Evangelists</option>
                  <option value="MEMBER">Members</option>
                </select>
                
                <select
                  value={genderFilter}
                  onChange={e => setGenderFilter(e.target.value)}
                  className="px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                >
                  <option value="ALL">All Genders</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {selectedUsers.size > 0 && (
                <div className="flex items-center gap-2 mr-3">
                  <span className="text-sm text-gray-600">
                    {selectedUsers.size} selected
                  </span>
                  <button
                    onClick={bulkDelete}
                    className="px-3 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors text-sm"
                  >
                    Delete Selected
                  </button>
                </div>
              )}
              
              <button
                onClick={exportUsers}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                Export CSV
              </button>
              
              <button
                onClick={openCreate}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <PlusIcon className="w-4 h-4" />
                Add Member
              </button>
              
              <div className="flex items-center gap-1 ml-2 border border-gray-200 rounded-xl p-1">
                <button
                  onClick={() => setView('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    view === 'grid' 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                  title="Grid View"
                >
                  <Squares2X2Icon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    view === 'list' 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                  title="List View"
                >
                  <Bars3BottomLeftIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
            <span className="text-sm text-gray-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-1 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="createdAt">Date Joined</option>
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="role">Role</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-1 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
            </button>
            <div className="ml-auto text-sm text-gray-600">
              Showing {filteredAndSorted.length} of {users.length} members
            </div>
          </div>
        </div>
        {/* User Display */}
        {loading ? (
          <Loading />
        ) : (
          <>
            {view === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSorted.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    isSelected={selectedUsers.has(user.id)}
                    onSelect={toggleSelection}
                    onEdit={openEdit}
                    onDelete={deleteUser}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50/80 backdrop-blur-sm">
                      <tr>
                        <th className="px-6 py-4 text-left">
                          <input
                            type="checkbox"
                            checked={selectedUsers.size === filteredAndSorted.length && filteredAndSorted.length > 0}
                            onChange={() => {
                              if (selectedUsers.size === filteredAndSorted.length) {
                                setSelectedUsers(new Set());
                              } else {
                                setSelectedUsers(new Set(filteredAndSorted.map(u => u.id)));
                              }
                            }}
                            className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Member
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contact
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredAndSorted.map((user) => (
                        <UserRow
                          key={user.id}
                          user={user}
                          isSelected={selectedUsers.has(user.id)}
                          onSelect={toggleSelection}
                          onEdit={openEdit}
                          onDelete={deleteUser}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {filteredAndSorted.length === 0 && (
                  <div className="text-center py-12">
                    <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No members found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {query || roleFilter !== 'ALL' || genderFilter !== 'ALL'
                        ? 'Try adjusting your search or filters.'
                        : 'Get started by adding a new member.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={showCreate} onClose={()=>setShowCreate(false)} title="New Member">
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-gray-600">First name</label>
              <input value={form.firstName||''} onChange={e=>setForm({...form, firstName:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="text-sm text-gray-600">Middle name</label>
              <input value={form.middleName||''} onChange={e=>setForm({...form, middleName:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="text-sm text-gray-600">Surname</label>
              <input value={form.sirName||''} onChange={e=>setForm({...form, sirName:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600">Age</label>
              <input type="number" min={0} value={form.age||''} onChange={e=>setForm({...form, age:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="text-sm text-gray-600">Gender</label>
              <select value={form.gender||''} onChange={e=>setForm({...form, gender:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2">
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Password</label>
            <input type="password" value={form.password||''} onChange={e=>setForm({...form, password:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Confirm Password</label>
            <input type="password" value={form.confirmPassword||''} onChange={e=>setForm({...form, confirmPassword:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Phone</label>
            <input value={form.phone||''} onChange={e=>setForm({...form, phone:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Role</label>
            <select value={form.role} onChange={e=>setForm({...form, role:e.target.value as any})} className="mt-1 w-full border rounded-lg px-3 py-2">
              <option value="MEMBER">Member</option>
              <option value="LEADER">Leader</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={()=>setShowCreate(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
            <button onClick={submitCreate} disabled={busy} className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-60">Create</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!showEdit} onClose={()=>setShowEdit(null)} title="Edit User">
        <div className="space-y-3">
          <div>
            <label className="text-sm text-gray-600">Name</label>
            <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Phone</label>
            <input value={form.phone||''} onChange={e=>setForm({...form, phone:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-sm text-gray-600">New Password (optional)</label>
            <input type="password" value={form.password||''} onChange={e=>setForm({...form, password:e.target.value})} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={()=>setShowEdit(null)} className="px-4 py-2 border rounded-lg">Cancel</button>
            <button onClick={submitEdit} disabled={busy} className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-60">Save</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}

// Dialogs
// Create modal
// Note: Keeping simple client-side validation; server validates again
function Modal({ open, onClose, children, title }: { open:boolean; onClose:()=>void; children: any; title: string; }){
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl relative">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><XMarkIcon className="w-5 h-5"/></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

// UserCard component for grid view
interface UserCardProps {
  user: ExtendedUser;
  isSelected: boolean;
  onSelect: (userId: string) => void;
  onEdit: (user: ExtendedUser) => void;
  onDelete: (userId: string) => void;
}

function UserCard({ user, isSelected, onSelect, onEdit, onDelete }: UserCardProps) {
  return (
    <div className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-xl transition-all duration-300 ${
      isSelected ? 'ring-2 ring-indigo-500 border-indigo-200' : ''
    }`}>
      <div className="flex items-start justify-between mb-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(user.id)}
          className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
        />
        <div className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeClasses(user.role)}`}>
            {user.role}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <ProfileAvatar
          userEmail={user.email || undefined}
          userName={getFullName(user)}
          profileImage={user.profileImage || undefined}
          size="large"
          className="ring-2 ring-white/50"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate" title={getFullName(user)}>
            {getFullName(user)}
          </h3>
          <p className="text-sm text-gray-600 truncate" title={user.email || ''}>
            {user.email}
          </p>
          {user.phone && (
            <p className="text-sm text-gray-500 truncate">
              {user.phone}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2 mb-4 text-sm text-gray-600">
        {user.gender && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Gender:</span>
            <span className="capitalize">{user.gender.toLowerCase()}</span>
          </div>
        )}
        {user.age && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Age:</span>
            <span>{user.age} years</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-gray-400" />
          <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
        <button
          onClick={() => onEdit(user)}
          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors text-sm font-medium"
        >
          <PencilIcon className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={() => onDelete(user.id)}
          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium"
        >
          <TrashIcon className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
}

// UserRow component for list view
interface UserRowProps {
  user: ExtendedUser;
  isSelected: boolean;
  onSelect: (userId: string) => void;
  onEdit: (user: ExtendedUser) => void;
  onDelete: (userId: string) => void;
}

function UserRow({ user, isSelected, onSelect, onEdit, onDelete }: UserRowProps) {
  return (
    <tr className={`hover:bg-gray-50/80 transition-colors ${
      isSelected ? 'bg-indigo-50/50' : ''
    }`}>
      <td className="px-6 py-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(user.id)}
          className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
        />
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <ProfileAvatar 
            userEmail={user.email || undefined}
            userName={getFullName(user)}
            profileImage={user.profileImage || undefined}
            size="small" 
          />
          <div>
            <div className="font-medium text-gray-900">{getFullName(user)}</div>
            {user.gender && user.age && (
              <div className="text-sm text-gray-500">
                {user.gender} • {user.age} years
              </div>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900">{user.email}</div>
        {user.phone && (
          <div className="text-sm text-gray-500">{user.phone}</div>
        )}
      </td>
      <td className="px-6 py-4">
        <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeClasses(user.role)}`}>
          {user.role}
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
      <td className="px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onEdit(user)}
            className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            <PencilIcon className="w-3 h-3" />
            Edit
          </button>
          <button
            onClick={() => onDelete(user.id)}
            className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
          >
            <TrashIcon className="w-3 h-3" />
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

