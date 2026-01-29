'use client';

import { 
  Users, 
  Shield, 
  Settings, 
  Database, 
  UserPlus, 
  FileText,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';

export default function AdminPanel() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'ADMIN') {
      // Redirect non-admin users to dashboard
      router.push('/dashboard');
    }
  }, [status, session, router]);

  if (status === 'loading') {
    return <Loading />;
  }

  if (!session || session.user?.role !== 'ADMIN') {
    return null;
  }

  const adminModules = [
    {
      title: 'User Management',
      description: 'Manage user accounts, roles, and permissions',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      href: '/admin/users',
      status: 'active'
    },
    {
      title: 'System Settings',
      description: 'Configure system preferences and settings',
      icon: Settings,
      color: 'bg-green-100 text-green-600',
      href: '/admin/settings',
      status: 'active'
    },
    {
      title: 'Database Management',
      description: 'Backup, restore, and maintain database',
      icon: Database,
      color: 'bg-purple-100 text-purple-600',
      href: '/admin/database',
      status: 'active'
    },
    {
      title: 'Security & Permissions',
      description: 'Manage security settings and user permissions',
      icon: Shield,
      color: 'bg-red-100 text-red-600',
      href: '/admin/security',
      status: 'coming-soon'
    },
    {
      title: 'Activity Logs',
      description: 'View system logs and user activities',
      icon: Activity,
      color: 'bg-yellow-100 text-yellow-600',
      href: '/admin/logs',
      status: 'coming-soon'
    },
    {
      title: 'Reports & Analytics',
      description: 'Advanced reporting and system analytics',
      icon: FileText,
      color: 'bg-indigo-100 text-indigo-600',
      href: '/admin/analytics',
      status: 'coming-soon'
    }
  ];

  const systemStats = [
    { 
      label: 'Total Users', 
      value: '24', 
      color: 'text-blue-600',
      icon: Users,
      change: '+3 this week'
    },
    { 
      label: 'Active Sessions', 
      value: '12', 
      color: 'text-green-600',
      icon: Activity,
      change: 'Currently online'
    },
    { 
      label: 'System Health', 
      value: '98%', 
      color: 'text-purple-600',
      icon: CheckCircle,
      change: 'All systems operational'
    },
    { 
      label: 'Database Size', 
      value: '2.4GB', 
      color: 'text-orange-600',
      icon: Database,
      change: '+120MB this month'
    }
  ];

  const recentActivities = [
    {
      action: 'New user registration',
      user: 'John Mwangi',
      time: '2 hours ago',
      type: 'success'
    },
    {
      action: 'Database backup completed',
      user: 'System',
      time: '6 hours ago',
      type: 'info'
    },
    {
      action: 'User role updated',
      user: 'Mary Njeri',
      time: '1 day ago',
      type: 'warning'
    },
    {
      action: 'System maintenance',
      user: 'Admin',
      time: '2 days ago',
      type: 'info'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </span>
        );
      case 'coming-soon':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Coming Soon
          </span>
        );
      default:
        return null;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info':
        return <Activity className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <DashboardLayout 
      title="Admin Panel" 
      subtitle="System administration and management tools"
    >
      <div className="space-y-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">1,234</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Events</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">23</p>
              </div>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">System Health</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">98.5%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Database Size</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">2.3GB</p>
              </div>
              <Database className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        {/* System Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {systemStats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-xs text-gray-500">{stat.change}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Admin Modules */}
          <div className="lg:col-span-2">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Administration Modules</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {adminModules.map((module, index) => {
                const IconComponent = module.icon;
                const isDisabled = module.status === 'coming-soon';
                return (
                  <div 
                    key={index}
                    className={`bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 transition-all duration-300 ${
                      isDisabled ? 'opacity-60 cursor-not-allowed' : 'hover:scale-105 cursor-pointer group'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl ${module.color} flex items-center justify-center ${!isDisabled && 'group-hover:scale-110'} transition-transform`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      {getStatusBadge(module.status)}
                    </div>
                    <div>
                      <h4 className={`text-lg font-semibold text-gray-900 mb-2 ${!isDisabled && 'group-hover:text-indigo-600'} transition-colors`}>
                        {module.title}
                      </h4>
                      <p className="text-gray-600 text-sm leading-relaxed mb-4">
                        {module.description}
                      </p>
                      {!isDisabled && (
                        <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition-colors">
                          Manage →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activities */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Recent Activities</h3>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    {getActivityIcon(activity.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.action}
                      </p>
                      <p className="text-xs text-gray-500">
                        by {activity.user} • {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-gray-200">
                <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition-colors">
                  View all activities →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
          <h3 className="text-2xl font-bold mb-4">Quick Admin Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-left hover:bg-white/20 transition-colors">
              <UserPlus className="w-8 h-8 mb-2" />
              <p className="font-medium">Add New User</p>
              <p className="text-sm text-white/80">Create user account</p>
            </button>
            <button className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-left hover:bg-white/20 transition-colors">
              <Database className="w-8 h-8 mb-2" />
              <p className="font-medium">Backup Database</p>
              <p className="text-sm text-white/80">Create system backup</p>
            </button>
            <button className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-left hover:bg-white/20 transition-colors">
              <FileText className="w-8 h-8 mb-2" />
              <p className="font-medium">System Report</p>
              <p className="text-sm text-white/80">Generate admin report</p>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
