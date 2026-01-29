'use client';

import { 
  Users, 
  Calendar, 
  ChartBar, 
  UserPlus, 
  Heart, 
  FileText,
  QrCode,
  Bell
} from 'lucide-react';

export default function Home() {
  const modules = [
    {
      title: 'Kusanyiko Registration',
      description: 'Register attendance for church gatherings with QR code scanning',
      icon: QrCode,
      color: 'bg-blue-100 text-blue-600',
      href: '/kusanyiko'
    },
    {
      title: 'Youth Events',
      description: 'Manage youth events and registrations',
      icon: Calendar,
      color: 'bg-green-100 text-green-600',
      href: '/youth-events'
    },
    {
      title: 'Amani Census',
      description: 'Comprehensive member registration and details',
      icon: Users,
      color: 'bg-purple-100 text-purple-600',
      href: '/census'
    },
    {
      title: 'Evangelism & Uvunaji',
      description: 'Track evangelism activities and new converts',
      icon: Heart,
      color: 'bg-red-100 text-red-600',
      href: '/evangelism'
    },
    {
      title: 'Reports',
      description: 'Generate and export comprehensive reports',
      icon: FileText,
      color: 'bg-yellow-100 text-yellow-600',
      href: '/reports'
    },
    {
      title: 'Admin Panel',
      description: 'Manage users, permissions, and system settings',
      icon: ChartBar,
      color: 'bg-indigo-100 text-indigo-600',
      href: '/admin'
    }
  ];

  const stats = [
    { label: 'Total Members', value: '1,248', color: 'text-blue-600' },
    { label: 'This Week\'s Kusanyiko', value: '342', color: 'text-green-600' },
    { label: 'Youth Registered', value: '89', color: 'text-purple-600' },
    { label: 'New Converts', value: '12', color: 'text-red-600' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Amani Area</h1>
                <p className="text-sm text-gray-500">Church Services Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell className="w-6 h-6" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-gray-600" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to Amani Area Church Management
          </h2>
          <p className="text-gray-600">
            Manage church services, events, member census, and evangelism activities all in one place.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center`}>
                  <ChartBar className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => {
            const IconComponent = module.icon;
            return (
              <div 
                key={index}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover-lift cursor-pointer transition-all duration-200 hover:shadow-lg group"
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-lg ${module.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                      {module.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {module.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition-colors">
                    Access Module →
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mt-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 text-white">
          <h3 className="text-2xl font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-left hover:bg-white/20 transition-colors">
              <QrCode className="w-8 h-8 mb-2" />
              <p className="font-medium">Scan QR Code</p>
              <p className="text-sm text-white/80">Quick registration</p>
            </button>
            <button className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-left hover:bg-white/20 transition-colors">
              <UserPlus className="w-8 h-8 mb-2" />
              <p className="font-medium">Add New Member</p>
              <p className="text-sm text-white/80">Register new member</p>
            </button>
            <button className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-left hover:bg-white/20 transition-colors">
              <FileText className="w-8 h-8 mb-2" />
              <p className="font-medium">Generate Report</p>
              <p className="text-sm text-white/80">Export latest data</p>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
