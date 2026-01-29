'use client';

import React from 'react';
import { 
  BellIcon, 
  MagnifyingGlassIcon, 
  Bars3Icon,
  ChevronDownIcon,
  UserIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  GlobeAltIcon,
  HeartIcon,
  ChartBarIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { Menu, Transition } from '@headlessui/react';
import { Fragment, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useProfile } from '@/contexts/ProfileContext';
import ProfileAvatar from './ProfileAvatar';
import Link from 'next/link';

interface HeaderProps {
  onMenuClick?: () => void;
  title?: string;
  subtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, title, subtitle }) => {
  const { data: session } = useSession();
  const { profileImage } = useProfile();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Mock notifications count - in real app, this would come from API
  const notificationCount = 3;
  
  // Mock data for quick stats in header
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const currentDate = new Date().toLocaleDateString([], { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' });
  };

  return (
  <header className="bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-200/50 fixed top-0 left-0 right-0 z-50 transition-colors duration-300">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center space-x-6">
            {/* Mobile Menu Button */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-3 rounded-2xl text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-300 group"
            >
              <Bars3Icon className="h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
            </button>
            
            {/* Brand/Logo for larger screens */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <HeartIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-gray-900 tracking-tight transition-colors duration-300">
                    Amani Area
                  </h1>
                  <p className="text-xs text-gray-500 font-medium transition-colors duration-300">
                    Church Management System
                  </p>
                </div>
              </div>

              {/* User Role Section */}
              {session && (
                <div className="hidden md:flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl border border-green-200 transition-all duration-300">
                  <div className="relative">
                    <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                    <div className="absolute inset-0 h-3 w-3 bg-green-400 rounded-full animate-ping opacity-75"></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-green-700 uppercase tracking-widest transition-colors duration-300">
                      {session.user?.role || 'Member'}
                    </span>
                    <span className="text-xs text-green-600 font-medium transition-colors duration-300">
                      Active Session
                    </span>
                  </div>
                </div>
              )}
              
              {/* Current Time & Date */}
              <div className="hidden xl:flex items-center space-x-4 ml-8 px-4 py-2 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-2xl transition-all duration-300">
                <div className="flex items-center space-x-2">
                  <ClockIcon className="h-4 w-4 text-indigo-600 transition-colors duration-300" />
                  <span className="text-sm font-semibold text-gray-700 transition-colors duration-300">{currentTime}</span>
                </div>
                <div className="w-px h-4 bg-gray-300 transition-colors duration-300"></div>
                <span className="text-xs text-gray-600 font-medium transition-colors duration-300">{currentDate}</span>
              </div>
            </div>
          </div>

          {/* Center - Enhanced Search */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors duration-300" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members, events, services, activities..."
                className="block w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl leading-5 bg-white/90 backdrop-blur-sm placeholder-gray-500 text-gray-900 focus:outline-none focus:placeholder-gray-400 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 shadow-sm hover:shadow-md text-sm"
              />
              {searchQuery && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <button
          onClick={() => setSearchQuery('')}
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-full transition-colors duration-200"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Quick Stats */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-2 bg-green-50 rounded-xl border border-green-200/50 transition-all duration-300">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-semibold text-green-700 transition-colors duration-300">234 Members</span>
              </div>
              <div className="flex items-center space-x-2 px-3 py-2 bg-indigo-50 rounded-xl border border-indigo-200/50 transition-all duration-300">
                <ChartBarIcon className="h-4 w-4 text-indigo-600 transition-colors duration-300" />
                <span className="text-xs font-semibold text-indigo-700 transition-colors duration-300">12 Events</span>
              </div>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button className="p-3 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl relative transition-all duration-300 group">
                <BellIcon className="h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-red-600 text-xs font-bold text-white shadow-lg animate-pulse">
                    {notificationCount}
                  </span>
                )}
              </button>
            </div>

            {/* User Dropdown */}
            {session && (
              <Menu as="div" className="relative">
                <div>
                  <Menu.Button className="flex items-center space-x-3 p-2 text-sm rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 hover:bg-gray-50 transition-all duration-300 group">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <ProfileAvatar 
                          userEmail={session.user?.email || undefined}
                          userName={session.user?.name || undefined}
                          size="medium"
                          fallbackColor="from-indigo-500 to-indigo-600"
                        />
                        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white animate-glow transition-colors duration-300"></div>
                      </div>
                      <div className="hidden md:block text-left">
                        <p className="text-sm font-bold text-gray-900 transition-colors duration-300">
                          {session.user?.name}
                        </p>
                        <p className="text-xs text-gray-500 font-medium transition-colors duration-300">{session.user?.role}</p>
                      </div>
                      <ChevronDownIcon className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 transition-colors duration-300" />
                    </div>
                  </Menu.Button>
                </div>

                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 z-10 mt-3 w-60 origin-top-right rounded-2xl bg-white/95 backdrop-blur-xl py-3 shadow-2xl ring-1 ring-black/5 focus:outline-none transition-colors duration-300">
                    {/* User Info in Dropdown */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <ProfileAvatar 
                          userEmail={session.user?.email || undefined}
                          userName={session.user?.name || undefined}
                          size="large"
                          fallbackColor="from-indigo-500 to-indigo-600"
                        />
                        <div>
                          <p className="text-sm font-bold text-gray-900 transition-colors duration-300">
                            {session.user?.name}
                          </p>
                          <p className="text-xs text-gray-500 transition-colors duration-300">{session.user?.role}</p>
                          <p className="text-xs text-green-600 font-medium transition-colors duration-300">● Online</p>
                        </div>
                      </div>
                    </div>

                    <div className="py-2">
                      <Menu.Item>
                        {({ active }) => (
                          <Link
                            href="/profile"
                            className={`${
                              active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                            } flex items-center px-4 py-3 text-sm font-medium transition-colors duration-200`}
                          >
                            <UserIcon className="h-5 w-5 mr-3" />
                            Your Profile
                          </Link>
                        )}
                      </Menu.Item>
                      
                      <Menu.Item>
                        {({ active }) => (
                          <Link
                            href="/settings"
                            className={`${
                              active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                            } flex items-center px-4 py-3 text-sm font-medium transition-colors duration-200`}
                          >
                            <Cog6ToothIcon className="h-5 w-5 mr-3" />
                            Settings
                          </Link>
                        )}
                      </Menu.Item>
                    </div>
                    
                    <div className="border-t border-gray-100 pt-2">
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleSignOut}
                            className={`${
                              active ? 'bg-red-50 text-red-700' : 'text-gray-700'
                            } flex items-center w-full px-4 py-3 text-sm font-medium text-left transition-colors duration-200`}
                          >
                            <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
                            Sign out
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
