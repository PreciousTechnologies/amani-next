'use client';

import React, { useState, ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useSession } from 'next-auth/react';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

const DashboardLayout: React.FC<LayoutProps> = ({ children, title, subtitle }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { data: session } = useSession();

  return (
  <div className="min-h-screen bg-white">
      {/* Enhanced Header - Position at the very top */}
      <Header 
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        title={title}
        subtitle={subtitle}
      />

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-all duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Enhanced Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main content area with enhanced spacing for wider sidebar */}
      <div className={`${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300 pt-20`}>
        {/* Main content with enhanced styling */}
        <main className="flex-1">
          <div className="px-6 py-8 max-w-full min-h-[calc(100vh-160px)]">
            <div className="animate-fade-in">
              {children}
            </div>
          </div>
        </main>
        
        {/* Enhanced Footer */}
  <footer className="bg-white/90 backdrop-blur-sm border-t border-gray-200/50 mt-12">
          <div className="px-6 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="flex items-center space-x-4">
                <p className="text-sm text-gray-600">
                  © 2025 Amani Area Church Management System. All rights reserved.
                </p>
                <div className="hidden md:flex items-center space-x-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-600 font-medium">System Online</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <a href="/privacy" className="hover:text-indigo-600 transition-colors duration-200">
                  Privacy Policy
                </a>
                <a href="/terms" className="hover:text-indigo-600 transition-colors duration-200">
                  Terms of Service
                </a>
                <a href="/support" className="hover:text-indigo-600 transition-colors duration-200">
                  Support
                </a>
                <div className="flex items-center space-x-2">
                  <span>Version 1.0.0</span>
                  <div className="h-1 w-1 bg-gray-400 rounded-full"></div>
                  <span>Build 2025.1.10</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default DashboardLayout;
