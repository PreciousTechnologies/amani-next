'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Loading from '@/components/Loading';
import { Shield, Check, X, User, Crown, Users } from 'lucide-react';

export default function AuthTestPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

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

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Crown className="w-5 h-5 text-yellow-600" />;
      case 'LEADER':
        return <Shield className="w-5 h-5 text-indigo-600" />;
      case 'MEMBER':
        return <User className="w-5 h-5 text-green-600" />;
      default:
        return <Users className="w-5 h-5 text-gray-600" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'LEADER':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'MEMBER':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full mb-4">
            <Check className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Authentication Test</h1>
          <p className="text-gray-600">Your authentication is working correctly!</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Session Information */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-indigo-600" />
              User Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Name</label>
                <p className="text-gray-900 font-medium">{session.user?.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{session.user?.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Role</label>
                <div className="flex items-center space-x-2 mt-1">
                  {getRoleIcon(session.user?.role || '')}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleColor(session.user?.role || '')}`}>
                    {session.user?.role}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">User ID</label>
                <p className="text-gray-900 font-mono text-sm">{session.user?.id}</p>
              </div>
            </div>
          </div>

          {/* Access Control Test */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-indigo-600" />
              Access Control
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Dashboard Access</span>
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Events Management</span>
                {session.user?.role === 'ADMIN' || session.user?.role === 'LEADER' ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <X className="w-4 h-4 text-red-600" />
                )}
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">User Management</span>
                {session.user?.role === 'ADMIN' ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <X className="w-4 h-4 text-red-600" />
                )}
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Reports Access</span>
                <Check className="w-4 h-4 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Demo Accounts */}
        <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Demo Accounts Available</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center mb-2">
                <Crown className="w-4 h-4 text-yellow-600 mr-2" />
                <span className="font-medium text-yellow-800">Admin</span>
              </div>
              <p className="text-sm text-gray-600">admin@amanichurch.com</p>
              <p className="text-sm text-gray-600">Password: admin123</p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <div className="flex items-center mb-2">
                <Shield className="w-4 h-4 text-indigo-600 mr-2" />
                <span className="font-medium text-indigo-800">Leader</span>
              </div>
              <p className="text-sm text-gray-600">leader@amanichurch.com</p>
              <p className="text-sm text-gray-600">Password: user123</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center mb-2">
                <User className="w-4 h-4 text-green-600 mr-2" />
                <span className="font-medium text-green-800">Member</span>
              </div>
              <p className="text-sm text-gray-600">member@amanichurch.com</p>
              <p className="text-sm text-gray-600">Password: user123</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push('/')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
