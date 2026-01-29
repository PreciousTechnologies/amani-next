'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
import ProfileAvatar from '@/components/ProfileAvatar';
import { useProfile } from '@/contexts/ProfileContext';
import {
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  EnvelopeIcon,
  CalendarIcon,
  UserIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  Bars3BottomLeftIcon,
  Squares2X2Icon,
  ClockIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XCircleIcon,
  PhoneIcon,
  HomeIcon,
  HeartIcon,
  DocumentArrowDownIcon,
  DocumentArrowUpIcon,
  AdjustmentsHorizontalIcon,
  UsersIcon,
  ExclamationTriangleIcon,
  CheckIcon,
  PhotoIcon,
  MapPinIcon,
  CakeIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';
import {
  UserIcon as UserIconSolid,
  ShieldCheckIcon as ShieldCheckIconSolid,
} from '@heroicons/react/24/solid';

// Interface for User data from database
interface DatabaseUser {
  id: string;
  name: string | null;
  email: string | null;
  role: 'ADMIN' | 'LEADER' | 'MEMBER';
  createdAt: Date;
  updatedAt: Date;
  phone?: string | null;
  profileImage?: string | null;
  address?: string | null;
  dateOfBirth?: Date | null;
  membershipClass?: string | null;
  baptismDate?: Date | null;
  joinDate?: Date | null;
  ministry?: string[] | null;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  } | null;
  occupation?: string | null;
  skills?: string[] | null;
  notes?: string | null;
}

// Enhanced member interface for form data
interface MemberFormData {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  dateOfBirth?: string;
  membershipClass?: string;
  baptismDate?: string;
  joinDate?: string;
  ministry?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  occupation?: string;
  skills?: string[];
  notes?: string;
  role: 'ADMIN' | 'LEADER' | 'MEMBER';
}

// Mock members data - replace with actual API call
const mockMembers = [
  {
    id: 1,
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main St, Springfield, IL 62701',
    dateOfBirth: '1985-03-15',
    joinDate: '2020-01-15',
    role: 'ADMIN',
    status: 'active',
    ministries: ['Worship Team', 'Finance Committee'],
    profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    emergencyContact: {
      name: 'Jane Smith',
      relationship: 'Wife',
      phone: '+1 (555) 123-4568'
    },
    baptismDate: '2020-02-15',
    membershipClass: 'completed',
    skills: ['Leadership', 'Finance', 'Music'],
    notes: 'Church treasurer and worship team leader'
  },
  {
    id: 2,
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@email.com',
    phone: '+1 (555) 234-5678',
    address: '456 Oak Ave, Springfield, IL 62702',
    dateOfBirth: '1990-07-22',
    joinDate: '2021-03-10',
    role: 'LEADER',
    status: 'active',
    ministries: ['Youth Ministry', 'Sunday School'],
    profilePicture: 'https://images.unsplash.com/photo-1494790108755-2616b612b820?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    emergencyContact: {
      name: 'Mike Johnson',
      relationship: 'Husband',
      phone: '+1 (555) 234-5679'
    },
    baptismDate: '2021-04-25',
    membershipClass: 'completed',
    skills: ['Teaching', 'Youth Work', 'Event Planning'],
    notes: 'Youth ministry coordinator and Sunday school teacher'
  },
  {
    id: 3,
    firstName: 'Michael',
    lastName: 'Chen',
    email: 'michael.chen@email.com',
    phone: '+1 (555) 345-6789',
    address: '789 Pine Rd, Springfield, IL 62703',
    dateOfBirth: '1978-11-08',
    joinDate: '2019-05-20',
    role: 'MEMBER',
    status: 'active',
    ministries: ['Outreach Team', 'Men\'s Ministry'],
    profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    emergencyContact: {
      name: 'Lisa Chen',
      relationship: 'Wife',
      phone: '+1 (555) 345-6790'
    },
    baptismDate: '2019-06-30',
    membershipClass: 'completed',
    skills: ['Community Service', 'Counseling'],
    notes: 'Active in community outreach programs'
  },
  {
    id: 4,
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@email.com',
    phone: '+1 (555) 456-7890',
    address: '321 Elm St, Springfield, IL 62704',
    dateOfBirth: '1995-01-12',
    joinDate: '2022-08-15',
    role: 'MEMBER',
    status: 'active',
    ministries: ['Children\'s Ministry', 'Worship Team'],
    profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    emergencyContact: {
      name: 'Robert Davis',
      relationship: 'Father',
      phone: '+1 (555) 456-7891'
    },
    baptismDate: '2022-09-18',
    membershipClass: 'completed',
    skills: ['Music', 'Children\'s Work', 'Photography'],
    notes: 'Children\'s ministry volunteer and backup vocalist'
  },
  {
    id: 5,
    firstName: 'David',
    lastName: 'Wilson',
    email: 'david.wilson@email.com',
    phone: '+1 (555) 567-8901',
    address: '654 Maple Dr, Springfield, IL 62705',
    dateOfBirth: '1982-09-30',
    joinDate: '2023-01-08',
    role: 'MEMBER',
    status: 'inactive',
    ministries: ['Men\'s Ministry'],
    profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    emergencyContact: {
      name: 'Mary Wilson',
      relationship: 'Mother',
      phone: '+1 (555) 567-8902'
    },
    baptismDate: '2023-02-12',
    membershipClass: 'in-progress',
    skills: ['Construction', 'Maintenance'],
    notes: 'Currently on medical leave'
  },
  {
    id: 6,
    firstName: 'Jennifer',
    lastName: 'Brown',
    email: 'jennifer.brown@email.com',
    phone: '+1 (555) 678-9012',
    address: '987 Cedar Ln, Springfield, IL 62706',
    dateOfBirth: '1988-04-18',
    joinDate: '2021-11-20',
    role: 'MEMBER',
    status: 'active',
    ministries: ['Women\'s Ministry', 'Prayer Team'],
    profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    emergencyContact: {
      name: 'James Brown',
      relationship: 'Husband',
      phone: '+1 (555) 678-9013'
    },
    baptismDate: '2021-12-25',
    membershipClass: 'completed',
    skills: ['Prayer', 'Hospitality', 'Administration'],
    notes: 'Women\'s ministry leader and prayer coordinator'
  }
];

const roles = ['All', 'ADMIN', 'LEADER', 'MEMBER'];
const statusFilters = ['All', 'active', 'inactive', 'pending'];
const membershipClassFilters = ['All', 'completed', 'in-progress', 'not-started'];

export default function MembersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { setUserProfileImage } = useProfile();
  const [members, setMembers] = useState<DatabaseUser[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<DatabaseUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedMembershipClass, setSelectedMembershipClass] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMember, setSelectedMember] = useState<DatabaseUser | null>(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  
  // New state variables for comprehensive functionality
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showEditMemberModal, setShowEditMemberModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<DatabaseUser | null>(null);
  const [showBulkActionsModal, setShowBulkActionsModal] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'joinDate' | 'role' | 'email'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [memberFormData, setMemberFormData] = useState<MemberFormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    membershipClass: 'not-started',
    baptismDate: '',
    joinDate: '',
    ministry: [],
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    occupation: '',
    skills: [],
    notes: '',
    role: 'MEMBER'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotificationState] = useState<{type: 'success' | 'error' | 'info'; message: string} | null>(null);

  // Initialize mock profile images once (prevent infinite loop due to changing function identity)
  // Profile photos are per-user via ProfileAvatar and API; no mock seeding

  // Get user role for permission checks
  const userRole = session?.user?.role || 'MEMBER';
  const canManageMembers = userRole === 'ADMIN' || userRole === 'LEADER';
  const isAdmin = userRole === 'ADMIN';
  const isMember = userRole === 'MEMBER';

  // Fetch users from database
  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/users');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setMembers(result.data.users);
          setFilteredMembers(result.data.users);
        } else {
          console.error('Failed to fetch members:', result.message);
        }
      } else {
        console.error('Failed to fetch members');
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated') {
      fetchMembers();
    }
  }, [status, router]);

  useEffect(() => {
    filterMembers();
  }, [searchQuery, selectedRole, selectedStatus, selectedMembershipClass, members, sortBy, sortOrder]);

  const filterMembers = () => {
    let filtered = members;

    // Search filter - search by name, email, and other available fields
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(member =>
        (member.name?.toLowerCase() || '').includes(query) ||
        (member.email?.toLowerCase() || '').includes(query) ||
        member.role.toLowerCase().includes(query)
      );
    }

    // Role filter
    if (selectedRole !== 'All') {
      filtered = filtered.filter(member => member.role === selectedRole);
    }

    // Status filter (mock implementation)
    if (selectedStatus !== 'All') {
      // Since we don't have status field, we'll mock it based on updatedAt
      filtered = filtered.filter(member => {
        const daysSinceUpdate = Math.floor((Date.now() - new Date(member.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
        if (selectedStatus === 'active') return daysSinceUpdate <= 30;
        if (selectedStatus === 'inactive') return daysSinceUpdate > 30;
        return true;
      });
    }

    // Membership class filter (mock implementation)
    if (selectedMembershipClass !== 'All') {
      // Mock implementation based on creation date
      filtered = filtered.filter(member => {
        const daysSinceJoin = Math.floor((Date.now() - new Date(member.createdAt).getTime()) / (1000 * 60 * 60 * 24));
        if (selectedMembershipClass === 'completed') return daysSinceJoin > 90;
        if (selectedMembershipClass === 'in-progress') return daysSinceJoin <= 90 && daysSinceJoin > 30;
        if (selectedMembershipClass === 'not-started') return daysSinceJoin <= 30;
        return true;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string | Date;
      let bValue: string | Date;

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
        case 'joinDate':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        default:
          aValue = a.name || '';
          bValue = b.name || '';
      }

      if (sortBy === 'joinDate') {
        const result = (aValue as Date).getTime() - (bValue as Date).getTime();
        return sortOrder === 'asc' ? result : -result;
      } else {
        const result = (aValue as string).localeCompare(bValue as string);
        return sortOrder === 'asc' ? result : -result;
      }
    });

    setFilteredMembers(filtered);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-100 text-red-800 border-red-200';
      case 'LEADER': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'MEMBER': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN': return <ShieldCheckIconSolid className="h-4 w-4" />;
      case 'LEADER': return <ShieldExclamationIcon className="h-4 w-4" />;
      case 'MEMBER': return <UserIconSolid className="h-4 w-4" />;
      default: return <UserIcon className="h-4 w-4" />;
    }
  };

  const handleRoleChange = async (memberId: string, newRole: 'ADMIN' | 'LEADER' | 'MEMBER') => {
    if (!isAdmin) return; // Only admins can change roles
    
    try {
      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: memberId, role: newRole }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // Update local state
          setMembers(prev => prev.map(member => 
            member.id === memberId ? { ...member, role: newRole } : member
          ));
          alert('Role updated successfully!');
        } else {
          alert('Failed to update role: ' + result.message);
        }
      } else {
        alert('Failed to update role');
      }
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Error updating role');
    }
  };

  const handleStatusChange = (memberId: string, newStatus: string) => {
    // This function is kept for future use when status field is added to the database
    console.log('Status change not implemented yet - need to add status field to user model');
  };

  // Comprehensive member management functions
  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotificationState({ type, message });
    setTimeout(() => setNotificationState(null), 5000);
  };

  const resetMemberForm = () => {
    setMemberFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      dateOfBirth: '',
      membershipClass: 'not-started',
      baptismDate: '',
      joinDate: '',
      ministry: [],
      emergencyContact: {
        name: '',
        phone: '',
        relationship: ''
      },
      occupation: '',
      skills: [],
      notes: '',
      role: 'MEMBER'
    });
  };

  const handleAddMember = async () => {
    if (!memberFormData.name || !memberFormData.email) {
      showNotification('error', 'Name and email are required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(memberFormData),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setMembers(prev => [...prev, result.data]);
          setShowAddMemberModal(false);
          resetMemberForm();
          showNotification('success', 'Member added successfully!');
          fetchMembers(); // Refresh the list
        } else {
          showNotification('error', 'Failed to add member: ' + result.message);
        }
      } else {
        showNotification('error', 'Failed to add member');
      }
    } catch (error) {
      console.error('Error adding member:', error);
      showNotification('error', 'Error adding member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditMember = async () => {
    if (!selectedMember || !memberFormData.name || !memberFormData.email) {
      showNotification('error', 'Name and email are required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: selectedMember.id,
          name: memberFormData.name,
          email: memberFormData.email,
          phone: memberFormData.phone,
          // Map allowed fields; server recomputes name when split fields change
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setMembers(prev => prev.map(member => 
            member.id === selectedMember.id ? { 
              ...member, 
              name: memberFormData.name,
              email: memberFormData.email,
              role: memberFormData.role,
              updatedAt: new Date()
            } : member
          ));
          setShowEditMemberModal(false);
          setSelectedMember(null);
          resetMemberForm();
          showNotification('success', 'Member updated successfully!');
          fetchMembers(); // Refresh the list
        } else {
          showNotification('error', 'Failed to update member: ' + result.message);
        }
      } else {
        showNotification('error', 'Failed to update member');
      }
    } catch (error) {
      console.error('Error updating member:', error);
      showNotification('error', 'Error updating member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async () => {
    if (!memberToDelete) return;

    setIsSubmitting(true);
    try {
      let response = await fetch('/api/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: memberToDelete.id }),
      });
      let result = await response.json();
      if (response.status === 409) {
        const proceed = confirm(`${result.message || 'Cannot delete user with related records.'}\n\nDo you want to force delete and remove/nullify related records?`);
        if (!proceed) return;
        response = await fetch('/api/users', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: memberToDelete.id, force: true }),
        });
        result = await response.json();
      }

      if (response.ok && result.success) {
        setMembers(prev => prev.filter(member => member.id !== memberToDelete.id));
        setShowDeleteConfirmModal(false);
        setMemberToDelete(null);
        showNotification('success', 'Member deleted successfully!');
      } else {
        showNotification('error', 'Failed to delete member: ' + (result?.message || '')); 
      }
    } catch (error) {
      console.error('Error deleting member:', error);
      showNotification('error', 'Error deleting member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkAction = async (action: 'delete' | 'export' | 'changeRole', newRole?: 'ADMIN' | 'LEADER' | 'MEMBER') => {
    if (selectedMembers.length === 0) {
      showNotification('error', 'No members selected');
      return;
    }

    setIsSubmitting(true);
    try {
      if (action === 'export') {
        const membersToExport = members.filter(member => selectedMembers.includes(member.id));
        const csvContent = generateCSV(membersToExport);
        downloadCSV(csvContent, 'church_members.csv');
        showNotification('success', `Exported ${selectedMembers.length} members`);
        setSelectedMembers([]);
        setShowBulkActionsModal(false);
        return;
      }

      if (action === 'delete') {
        const promises = selectedMembers.map(memberId => 
          fetch('/api/users', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: memberId }),
          })
        );

        const responses = await Promise.all(promises);
        const results = await Promise.all(responses.map(r => r.json()));
        
        const successful = results.filter(r => r.success).length;
        if (successful > 0) {
          setMembers(prev => prev.filter(member => !selectedMembers.includes(member.id)));
          showNotification('success', `Deleted ${successful} members`);
        }
        
        if (successful < selectedMembers.length) {
          showNotification('error', `Failed to delete ${selectedMembers.length - successful} members`);
        }
      }

      if (action === 'changeRole' && newRole) {
        const promises = selectedMembers.map(memberId => 
          fetch('/api/users', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: memberId, role: newRole }),
          })
        );

        const responses = await Promise.all(promises);
        const results = await Promise.all(responses.map(r => r.json()));
        
        const successful = results.filter(r => r.success).length;
        if (successful > 0) {
          setMembers(prev => prev.map(member => 
            selectedMembers.includes(member.id) ? { ...member, role: newRole } : member
          ));
          showNotification('success', `Updated role for ${successful} members`);
        }
        
        if (successful < selectedMembers.length) {
          showNotification('error', `Failed to update role for ${selectedMembers.length - successful} members`);
        }
      }

      setSelectedMembers([]);
      setShowBulkActionsModal(false);
    } catch (error) {
      console.error('Error performing bulk action:', error);
      showNotification('error', 'Error performing bulk action');
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateCSV = (members: DatabaseUser[]) => {
    const headers = ['Name', 'Email', 'Role', 'Phone', 'Address', 'Join Date', 'Membership Class'];
    const rows = members.map(member => [
      member.name || '',
      member.email || '',
      member.role,
      '', // phone placeholder
      '', // address placeholder
      new Date(member.createdAt).toLocaleDateString(),
      '' // membership class placeholder
    ]);
    
    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const openEditModal = (member: DatabaseUser) => {
    setSelectedMember(member);
    setMemberFormData({
      name: member.name || '',
      email: member.email || '',
      phone: '',
      address: '',
      dateOfBirth: '',
      membershipClass: 'not-started',
      baptismDate: '',
      joinDate: '',
      ministry: [],
      emergencyContact: {
        name: '',
        phone: '',
        relationship: ''
      },
      occupation: '',
      skills: [],
      notes: '',
      role: member.role
    });
    setShowEditMemberModal(true);
  };

  const openDeleteModal = (member: DatabaseUser) => {
    setMemberToDelete(member);
    setShowDeleteConfirmModal(true);
  };

  const toggleMemberSelection = (memberId: string) => {
    setSelectedMembers(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const selectAllMembers = () => {
    setSelectedMembers(prev => 
      prev.length === filteredMembers.length 
        ? [] 
        : filteredMembers.map(member => member.id)
    );
  };

  if (status === 'loading') {
    return <Loading />;
  }

  if (!session) {
    return null;
  }

  return (
    <DashboardLayout 
      title={isMember ? "Church Directory" : "Members Management"} 
      subtitle={isMember ? "Browse church member directory and connect with the community" : "Manage church members, roles, and membership information"}
    >
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border max-w-md transform transition-all duration-300 ${
          notification.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
          notification.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
          'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          <div className="flex items-center space-x-2">
            {notification.type === 'success' && <CheckCircleIcon className="h-5 w-5 text-green-600" />}
            {notification.type === 'error' && <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />}
            {notification.type === 'info' && <InformationCircleIcon className="h-5 w-5 text-blue-600" />}
            <span className="font-medium">{notification.message}</span>
            <button
              onClick={() => setNotificationState(null)}
              className="ml-auto text-gray-400 hover:text-gray-600"
            >
              <XCircleIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      
      <div className="space-y-8">
        {/* Header Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center space-x-4">
            {canManageMembers && (
              <>
                <button 
                  onClick={() => setShowAddMemberModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                >
                  <PlusIcon className="h-5 w-5" />
                  <span>Add Member</span>
                </button>
                
                {selectedMembers.length > 0 && (
                  <>
                    <button 
                      onClick={() => setShowBulkActionsModal(true)}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                    >
                      <AdjustmentsHorizontalIcon className="h-5 w-5" />
                      <span>Bulk Actions ({selectedMembers.length})</span>
                    </button>
                    
                    <button 
                      onClick={() => setSelectedMembers([])}
                      className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2"
                    >
                      <XCircleIcon className="h-5 w-5" />
                      <span>Clear</span>
                    </button>
                  </>
                )}
              </>
            )}
            
            {canManageMembers && (
              <button 
                onClick={() => handleBulkAction('export')}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
              >
                <DocumentArrowDownIcon className="h-5 w-5" />
                <span>Export</span>
              </button>
            )}
            
            {isMember && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl px-6 py-3">
                <div className="flex items-center space-x-2">
                  <InformationCircleIcon className="h-5 w-5 text-blue-600" />
                  <span className="text-blue-800 font-medium">Browse member directory and connect with others</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {/* Bulk Select Toggle */}
            {canManageMembers && (
              <button
                onClick={selectAllMembers}
                className={`p-3 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  selectedMembers.length === filteredMembers.length && filteredMembers.length > 0
                    ? 'bg-indigo-100 text-indigo-700' 
                    : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
                }`}
              >
                <UsersIcon className="h-5 w-5" />
                <span className="hidden sm:inline">
                  {selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? 'Deselect All' : 'Select All'}
                </span>
              </button>
            )}
            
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

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Members</p>
                <p className="text-3xl font-bold text-indigo-600">{members.length}</p>
              </div>
              <UserGroupIcon className="h-8 w-8 text-indigo-500" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Admins</p>
                <p className="text-3xl font-bold text-red-600">
                  {members.filter(m => m.role === 'ADMIN').length}
                </p>
              </div>
              <ShieldCheckIcon className="h-8 w-8 text-red-500" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Leaders</p>
                <p className="text-3xl font-bold text-blue-600">
                  {members.filter(m => m.role === 'LEADER').length}
                </p>
              </div>
              <ShieldCheckIcon className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Members</p>
                <p className="text-3xl font-bold text-green-600">
                  {members.filter(m => m.role === 'MEMBER').length}
                </p>
              </div>
              <UserIcon className="h-8 w-8 text-green-500" />
            </div>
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
              placeholder="Search members by name, email, phone, or ministry..."
              className="block w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 shadow-sm"
            />
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Role Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Role</label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>{role}</option>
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

                {/* Membership Class Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Membership Class</label>
                  <select
                    value={selectedMembershipClass}
                    onChange={(e) => setSelectedMembershipClass(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                  >
                    {membershipClassFilters.map((membershipClass) => (
                      <option key={membershipClass} value={membershipClass}>{membershipClass}</option>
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
            Showing <span className="font-semibold text-gray-900">{filteredMembers.length}</span> of{' '}
            <span className="font-semibold text-gray-900">{members.length}</span> members
            {selectedMembers.length > 0 && (
              <span className="ml-2 text-indigo-600 font-semibold">
                ({selectedMembers.length} selected)
              </span>
            )}
          </p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>Sort by:</span>
              <select 
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-') as [typeof sortBy, typeof sortOrder];
                  setSortBy(field);
                  setSortOrder(order);
                }}
                className="border border-gray-200 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
                <option value="email-asc">Email (A-Z)</option>
                <option value="email-desc">Email (Z-A)</option>
                <option value="joinDate-desc">Join Date (Newest)</option>
                <option value="joinDate-asc">Join Date (Oldest)</option>
                <option value="role-asc">Role (A-Z)</option>
                <option value="role-desc">Role (Z-A)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Members Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group"
              >
                {/* Member Header */}
                <div className="relative bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
                  {canManageMembers && (
                    <div className="absolute top-2 left-2">
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(member.id)}
                        onChange={() => toggleMemberSelection(member.id)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                      />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center space-x-1 ${getRoleColor(member.role)}`}>
                      {getRoleIcon(member.role)}
                      <span>{member.role}</span>
                    </span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <ProfileAvatar
                      userEmail={member.email || undefined}
                      userName={member.name || undefined}
                      profileImage={member.profileImage || undefined}
                      size="large"
                      className="bg-white shadow-lg"
                      fallbackColor="from-indigo-600 to-purple-600"
                    />
                    <div className="text-white">
                      <h3 className="text-xl font-bold">{member.name || 'Unknown User'}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 bg-green-100 text-green-800`}>
                          <CheckCircleIcon className="h-3 w-3" />
                          <span>Active</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Content */}
                <div className="p-6">
                  {/* Contact Information */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-gray-600">
                      <EnvelopeIcon className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="text-sm truncate">{member.email || 'No email'}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <CalendarIcon className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="text-sm">Joined {new Date(member.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <UserIcon className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="text-sm">Member since {new Date(member.createdAt).getFullYear()}</span>
                    </div>
                  </div>

                  {/* Role and Info */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Role & Status</h4>
                    <div className="flex flex-wrap gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center space-x-1 ${getRoleColor(member.role)}`}>
                        {getRoleIcon(member.role)}
                        <span>{member.role}</span>
                      </span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                        Active Member
                      </span>
                    </div>
                  </div>

                  {/* Placeholder for future features */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Additional Info</h4>
                    <div className="text-sm text-gray-500 bg-gray-50 rounded-lg p-3">
                      Extended member information will be available here once additional fields are added to the user profile.
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedMember(member);
                          setShowMemberModal(true);
                        }}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                        title="View Details"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      {canManageMembers && (
                        <>
                          <button 
                            onClick={() => openEditModal(member)}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                            title="Edit Member"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          {isAdmin && (
                            <button 
                              onClick={() => openDeleteModal(member)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                              title="Delete Member"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex items-center space-x-2">
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value as 'ADMIN' | 'LEADER' | 'MEMBER')}
                          className="text-xs border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          title="Change Role"
                        >
                          <option value="MEMBER">Member</option>
                          <option value="LEADER">Leader</option>
                          <option value="ADMIN">Admin</option>
                        </select>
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
              {filteredMembers.map((member) => (
                <div key={member.id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      {canManageMembers && (
                        <input
                          type="checkbox"
                          checked={selectedMembers.includes(member.id)}
                          onChange={() => toggleMemberSelection(member.id)}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                      )}
                      <ProfileAvatar 
                        userEmail={member.email || undefined}
                        userName={member.name || undefined}
                        profileImage={member.profileImage || undefined}
                        size="large"
                        fallbackColor="from-indigo-500 to-purple-600"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {member.name}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold border flex items-center space-x-1 ${getRoleColor(member.role)}`}>
                            {getRoleIcon(member.role)}
                            <span>{member.role}</span>
                          </span>
                        </div>
                        <div className="flex items-center space-x-6 text-sm text-gray-500 mb-2">
                          <span className="flex items-center">
                            <EnvelopeIcon className="h-4 w-4 mr-1" />
                            {member.email}
                          </span>
                          <span className="flex items-center">
                            <CalendarIcon className="h-4 w-4 mr-1" />
                            Joined {new Date(member.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedMember(member);
                          setShowMemberModal(true);
                        }}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                        title="View Details"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </button>
                      {canManageMembers && (
                        <>
                          <button 
                            onClick={() => openEditModal(member)}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                            title="Edit Member"
                          >
                            <PencilIcon className="h-5 w-5" />
                          </button>
                          {isAdmin && (
                            <button 
                              onClick={() => openDeleteModal(member)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                              title="Delete Member"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          )}
                        </>
                      )}
                      {isAdmin && (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value as 'ADMIN' | 'LEADER' | 'MEMBER')}
                          className="text-sm border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          title="Change Role"
                        >
                          <option value="MEMBER">Member</option>
                          <option value="LEADER">Leader</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredMembers.length === 0 && (
          <div className="text-center py-16">
            <UserGroupIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No members found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || selectedRole !== 'All' || selectedStatus !== 'All' || selectedMembershipClass !== 'All'
                ? 'Try adjusting your filters or search query.'
                : isMember 
                  ? 'No members to display at the moment.'
                  : 'Add your first member to get started.'}
            </p>
            {canManageMembers && (
              <button 
                onClick={() => setShowAddMemberModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 mx-auto"
              >
                <PlusIcon className="h-5 w-5" />
                <span>Add Member</span>
              </button>
            )}
          </div>
        )}

        {/* Member Detail Modal */}
        {showMemberModal && selectedMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Member Details</h2>
                  <button
                    onClick={() => setShowMemberModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  {/* Basic Info */}
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                      <UserIcon className="h-12 w-12 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{selectedMember.name}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold border flex items-center space-x-1 ${getRoleColor(selectedMember.role)}`}>
                          {getRoleIcon(selectedMember.role)}
                          <span>{selectedMember.role}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Contact Information</h4>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm">{selectedMember.email}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Membership Information</h4>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm">Joined: {new Date(selectedMember.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm">Last Updated: {new Date(selectedMember.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Member Modal */}
        {showAddMemberModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Add New Member</h2>
                  <button
                    onClick={() => {
                      setShowAddMemberModal(false);
                      resetMemberForm();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={(e) => { e.preventDefault(); handleAddMember(); }} className="space-y-6">
                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={memberFormData.name}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
                      <input
                        type="email"
                        value={memberFormData.email}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={memberFormData.phone || ''}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter phone number"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
                      <select
                        value={memberFormData.role}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, role: e.target.value as 'ADMIN' | 'LEADER' | 'MEMBER' }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="MEMBER">Member</option>
                        <option value="LEADER">Leader</option>
                        {isAdmin && <option value="ADMIN">Admin</option>}
                      </select>
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddMemberModal(false);
                        resetMemberForm();
                      }}
                      className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Adding...</span>
                        </>
                      ) : (
                        <>
                          <PlusIcon className="h-4 w-4" />
                          <span>Add Member</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Edit Member Modal */}
        {showEditMemberModal && selectedMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Edit Member</h2>
                  <button
                    onClick={() => {
                      setShowEditMemberModal(false);
                      setSelectedMember(null);
                      resetMemberForm();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={(e) => { e.preventDefault(); handleEditMember(); }} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={memberFormData.name}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
                      <input
                        type="email"
                        value={memberFormData.email}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
                      <select
                        value={memberFormData.role}
                        onChange={(e) => setMemberFormData(prev => ({ ...prev, role: e.target.value as 'ADMIN' | 'LEADER' | 'MEMBER' }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={!isAdmin}
                      >
                        <option value="MEMBER">Member</option>
                        <option value="LEADER">Leader</option>
                        {isAdmin && <option value="ADMIN">Admin</option>}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditMemberModal(false);
                        setSelectedMember(null);
                        resetMemberForm();
                      }}
                      className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <CheckIcon className="h-4 w-4" />
                          <span>Update Member</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirmModal && memberToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="bg-red-100 rounded-full p-3">
                    <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
                  </div>
                </div>
                
                <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Delete Member</h2>
                <p className="text-gray-600 text-center mb-6">
                  Are you sure you want to delete <strong>{memberToDelete.name}</strong>? This action cannot be undone.
                </p>
                
                <div className="flex items-center justify-center space-x-4">
                  <button
                    onClick={() => {
                      setShowDeleteConfirmModal(false);
                      setMemberToDelete(null);
                    }}
                    className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteMember}
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <TrashIcon className="h-4 w-4" />
                        <span>Delete</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Actions Modal */}
        {showBulkActionsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Bulk Actions</h2>
                  <button
                    onClick={() => setShowBulkActionsModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <p className="text-gray-600 mb-6">
                  Selected {selectedMembers.length} member{selectedMembers.length !== 1 ? 's' : ''}. Choose an action:
                </p>
                
                <div className="space-y-3">
                  <button
                    onClick={() => handleBulkAction('export')}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left bg-green-50 hover:bg-green-100 text-green-700 rounded-xl transition-colors duration-200"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5" />
                    <span>Export Selected Members</span>
                  </button>
                  
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => handleBulkAction('changeRole', 'MEMBER')}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors duration-200"
                      >
                        <UserIcon className="h-5 w-5" />
                        <span>Set Role to Member</span>
                      </button>
                      
                      <button
                        onClick={() => handleBulkAction('changeRole', 'LEADER')}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors duration-200"
                      >
                        <ShieldExclamationIcon className="h-5 w-5" />
                        <span>Set Role to Leader</span>
                      </button>
                      
                      <button
                        onClick={() => handleBulkAction('delete')}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left bg-red-50 hover:bg-red-100 text-red-700 rounded-xl transition-colors duration-200"
                      >
                        <TrashIcon className="h-5 w-5" />
                        <span>Delete Selected Members</span>
                      </button>
                    </>
                  )}
                </div>
                
                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => setShowBulkActionsModal(false)}
                    className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
