'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HomeIcon,
  HeartIcon,
  CalendarIcon,
  UserGroupIcon,
  DocumentTextIcon,
  QrCodeIcon,
  ChartBarIcon,
  CubeIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  DocumentChartBarIcon,
  Cog6ToothIcon,
  ClipboardDocumentCheckIcon,
  ArrowRightOnRectangleIcon,
  XMarkIcon,
  ShieldCheckIcon,
  CameraIcon,
  MapPinIcon,
  BuildingOfficeIcon,
  BanknotesIcon,
  GlobeAltIcon,
  BuildingStorefrontIcon,
  RectangleStackIcon,
  UserPlusIcon,
  PresentationChartBarIcon,
} from '@heroicons/react/24/outline';
import { useSession, signOut } from 'next-auth/react';
import { useProfile } from '@/contexts/ProfileContext';
import ProfileAvatar from './ProfileAvatar';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggle?: () => void;
}

// Organized navigation sections for comprehensive church management
const navigationSections = [
  {
    title: 'OVERVIEW',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, description: 'Central hub with KPIs and real-time metrics' },
    ]
  },
  {
    title: 'GEOGRAPHIC MANAGEMENT',
    items: [
      { name: 'Countries', href: '/admin/geography/countries', icon: GlobeAltIcon, description: 'Manage countries and geographic regions' },
      { name: 'Regions', href: '/admin/geography/regions', icon: MapPinIcon, description: 'Manage regional divisions' },
      { name: 'Districts', href: '/admin/geography/districts', icon: BuildingOfficeIcon, description: 'Manage district boundaries' },
    ]
  },
  {
    title: 'CHURCH ORGANIZATION',
    items: [
      { name: 'Service Regions', href: '/admin/organization/regions', icon: RectangleStackIcon, description: 'Manage service regions' },
      { name: 'Service Centres', href: '/admin/organization/centres', icon: BuildingStorefrontIcon, description: 'Manage service centres' },
      { name: 'Service Areas', href: '/admin/organization/areas', icon: CubeIcon, description: 'Manage service areas' },
      { name: 'Zones & Cells', href: '/admin/organization/zones', icon: UserGroupIcon, description: 'Manage zones and cells' },
    ]
  },
  {
    title: 'MEMBER MANAGEMENT',
    items: [
      { name: 'Member Directory', href: '/members', icon: UsersIcon, description: 'Complete member database with profiles' },
      { name: 'Add New Member', href: '/members/new', icon: UserPlusIcon, description: 'Register new church members' },
      { name: 'Member Reports', href: '/members/reports', icon: PresentationChartBarIcon, description: 'Member statistics and analytics' },
    ]
  },
  {
    title: 'FINANCIAL MANAGEMENT',
    items: [
      { name: 'Sunday Offerings', href: '/offerings', icon: BanknotesIcon, description: 'Record and track weekly offerings' },
      { name: 'Financial Reports', href: '/offerings/reports', icon: ChartBarIcon, description: 'Financial analytics and summaries' },
    ]
  },
  {
    title: 'EVENTS & ACTIVITIES',
    items: [
      { name: 'All Events', href: '/events', icon: CalendarIcon, description: 'Church events and service management' },
      { name: 'Create Event', href: '/events/new', icon: ClipboardDocumentCheckIcon, description: 'Create new church events' },
      { name: 'Guest Events', href: '/events/guest', icon: UserGroupIcon, description: 'Events open to non-members' },
      { name: 'Event Analytics', href: '/events/analytics', icon: PresentationChartBarIcon, description: 'Event attendance and impact reports' },
    ]
  },
  {
    title: 'MINISTRY ACTIVITIES',
    items: [
      { name: 'Evangelism', href: '/evangelism', icon: HeartIcon, description: 'Outreach programs and mission activities' },
      { name: 'Weekly Reports', href: '/reports/weekly', icon: DocumentChartBarIcon, description: 'Cell and zone weekly reports' },
      { name: 'Donation', href: '/donation', icon: DocumentTextIcon, description: 'Support the ministry' },
    ]
  },
  {
    title: 'TOOLS & UTILITIES',
    items: [
      { name: 'QR Codes', href: '/qr', icon: QrCodeIcon, description: 'Your membership and RSVP QR codes' },
      { name: 'QR Scanner', href: '/scanner', icon: CameraIcon, description: 'Digital attendance and check-in system' },
      { name: 'Settings', href: '/settings', icon: Cog6ToothIcon, description: 'System configuration and preferences' },
    ]
  }
];

const adminSections = [
  {
    title: 'ADMIN CONTROLS',
    items: [
      { name: 'Admin Panel', href: '/admin', icon: ShieldCheckIcon, description: 'System administration and management' },
      { name: 'User Management', href: '/admin/users', icon: UsersIcon, description: 'Manage all members and admins' },
      { name: 'System Logs', href: '/admin/logs', icon: ClipboardDocumentListIcon, description: 'Monitor system activities and audit trails' },
    ]
  },
  {
    title: 'ADVANCED REPORTING',
    items: [
      { name: 'Executive Reports', href: '/reports/executive', icon: PresentationChartBarIcon, description: 'High-level organizational reports' },
      { name: 'Geographic Analytics', href: '/reports/geography', icon: GlobeAltIcon, description: 'Geographic distribution and growth' },
      { name: 'Financial Analytics', href: '/reports/financial', icon: BanknotesIcon, description: 'Comprehensive financial analysis' },
      { name: 'Growth Metrics', href: '/reports/growth', icon: ChartBarIcon, description: 'Church growth and development metrics' },
    ]
  }
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, isCollapsed = false, onToggle }) => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { profileImage } = useProfile();

  const handleLogout = () => {
    signOut({ callbackUrl: '/auth/signin' });
    onClose();
  };

  const isAdmin = session?.user?.role === 'ADMIN';
  const allSections = isAdmin ? [...navigationSections, ...adminSections] : navigationSections;

  return (
    <>
      {/* Enhanced Mobile/Desktop Sidebar */}
  <div className={`${isOpen ? 'translate-x-0' : '-translate-x-full'} fixed top-20 bottom-0 left-0 z-40 ${isCollapsed ? 'w-16' : 'w-64'} bg-white/95 backdrop-blur-xl shadow-2xl transform transition-all duration-500 ease-out lg:translate-x-0 flex flex-col overflow-hidden`}>
        
        {/* Enhanced User Profile Section */}
        {!isCollapsed && (
          <div className="p-4 border-b border-gray-200/50 bg-gradient-to-br from-white to-indigo-50/30 flex-shrink-0 transition-colors duration-300">
            <div className="flex items-center">
              <div className="relative">
                <ProfileAvatar 
                  userEmail={session?.user?.email || undefined}
                  userName={session?.user?.name || undefined}
                  size="large"
                  fallbackColor="from-indigo-500 to-indigo-600"
                />
                <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center animate-glow">
                  <div className="h-1.5 w-1.5 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-base font-bold text-gray-900 tracking-tight truncate">
                  {session?.user?.name || 'Guest User'}
                </p>
                <p className="text-xs text-gray-600 font-medium truncate">{session?.user?.role || 'Member'}</p>
                <div className="flex items-center mt-1">
                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  <span className="text-xs text-green-600 font-semibold">Online</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="lg:hidden p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Collapsed Header */}
        {isCollapsed && (
          <div className="p-3 border-b border-gray-200/50 bg-gradient-to-br from-white to-indigo-50/30 flex-shrink-0">
            <div className="flex justify-center">
              <div className="relative">
                <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <HeartIcon className="h-6 w-6 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-white animate-glow"></div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Navigation with Sections - Scrollable */}
  <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-gray-100">
          {allSections.map((section) => (
            <div key={section.title} className="space-y-2">
              {!isCollapsed && (
                <div className="text-xs font-bold text-gray-600 uppercase tracking-widest px-3">
                  {section.title}
                </div>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || 
                                 (item.href !== '/dashboard' && pathname.startsWith(item.href));
                  
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group ${
                        isActive 
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg' 
                          : 'text-gray-700 hover:text-indigo-700 hover:bg-indigo-50'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                      title={isCollapsed ? item.name : item.description}
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        <div className={`flex-shrink-0 h-5 w-5 ${isCollapsed ? '' : 'mr-3'} transition-all duration-300 ${
                          isActive ? 'text-white' : 'text-gray-500 group-hover:text-indigo-600'
                        }`}>
                          <item.icon className="h-5 w-5" />
                        </div>
                        {!isCollapsed && (
                          <div className="flex-1 min-w-0">
                            <div className={`font-semibold text-sm truncate ${
                              isActive ? 'text-white' : 'text-gray-700 group-hover:text-indigo-700'
                            }`}>
                              {item.name}
                            </div>
                          </div>
                        )}
                      </div>
                      {isActive && !isCollapsed && (
                        <div className="flex-shrink-0 h-1.5 w-1.5 bg-white rounded-full shadow-lg"></div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Enhanced Quick Actions - Fixed at bottom */}
        {!isCollapsed && (
          <div className="p-4 border-t border-gray-200/50 bg-gradient-to-br from-gray-25 to-white flex-shrink-0">
            <div className="space-y-3">
              <div className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-2 px-1">
                Quick Actions
              </div>
              <div className="space-y-2">
                {isAdmin ? (
                  <>
                    <Link href="/events/new" onClick={onClose} className="flex items-center justify-center w-full px-3 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-xs font-semibold rounded-lg shadow-lg hover:from-indigo-700 hover:to-indigo-800 hover:shadow-xl transition-all duration-300 group border border-indigo-500/20">
                      <CalendarIcon className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-transform duration-200" />
                      <span>New Event</span>
                    </Link>
                    <Link href="/members/new" onClick={onClose} className="flex items-center justify-center w-full px-3 py-2.5 bg-white text-gray-700 text-xs font-semibold rounded-lg shadow-md border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-lg transition-all duration-300 group">
                      <UserGroupIcon className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-transform duration-200" />
                      <span>Add Member</span>
                    </Link>
                    <Link href="/scanner" onClick={onClose} className="flex items-center justify-center w-full px-3 py-2.5 bg-white text-gray-700 text-xs font-semibold rounded-lg shadow-md border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-lg transition-all duration-300 group">
                      <QrCodeIcon className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-transform duration-200" />
                      <span>QR Scanner</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/events" onClick={onClose} className="flex items-center justify-center w-full px-3 py-2.5 bg-white text-gray-700 text-xs font-semibold rounded-lg shadow-md border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-lg transition-all duration-300 group">
                      <CalendarIcon className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-transform duration-200" />
                      <span>Browse Events</span>
                    </Link>
                    <Link href="/qr" onClick={onClose} className="flex items-center justify-center w-full px-3 py-2.5 bg-white text-gray-700 text-xs font-semibold rounded-lg shadow-md border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-lg transition-all duration-300 group">
                      <QrCodeIcon className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-transform duration-200" />
                      <span>QR Codes</span>
                    </Link>
                    <Link href="/donation" onClick={onClose} className="flex items-center justify-center w-full px-3 py-2.5 bg-white text-gray-700 text-xs font-semibold rounded-lg shadow-md border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-lg transition-all duration-300 group">
                      <DocumentTextIcon className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-transform duration-200" />
                      <span>Donation</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Logout Section - Fixed at bottom */}
    <div className="p-4 border-t border-gray-200/50 flex-shrink-0">
          <button
            onClick={handleLogout}
      className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-center'} w-full px-3 py-2.5 text-xs text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300 group border-2 border-transparent hover:border-red-200 font-semibold`}
            title={isCollapsed ? 'Sign Out' : ''}
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4 group-hover:scale-110 transition-transform duration-300" />
            {!isCollapsed && <span className="ml-1.5">Sign Out</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
