'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
// Appearance controls removed
import {
  BellIcon,
  ShieldCheckIcon,
  CogIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  XMarkIcon,
  DevicePhoneMobileIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

// Types
interface UserProfile {
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  avatar?: string;
  bio: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  eventReminders: boolean;
  announcementAlerts: boolean;
  membershipUpdates: boolean;
  financialAlerts: boolean;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: number;
  passwordExpiry: number;
  loginNotifications: boolean;
  deviceTrust: boolean;
}

interface PrivacySettings {
  profileVisibility: 'public' | 'members' | 'private';
  showEmail: boolean;
  showPhone: boolean;
  allowDirectMessages: boolean;
  shareAttendance: boolean;
}

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State management
  const [activeTab, setActiveTab] = useState<'notifications' | 'security' | 'privacy' | 'system'>('notifications');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notificationBanner, setNotificationBanner] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Show notification
  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotificationBanner({ type, message });
    setTimeout(() => setNotificationBanner(null), 5000);
  };

  // Profile state removed from Settings (managed via header/profile page)

  // Settings states
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    eventReminders: true,
    announcementAlerts: true,
    membershipUpdates: true,
    financialAlerts: false
  });

  const [security, setSecurity] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    sessionTimeout: 60,
    passwordExpiry: 90,
    loginNotifications: true,
    deviceTrust: true
  });

  const [privacy, setPrivacy] = useState<PrivacySettings>({
    profileVisibility: 'members',
    showEmail: false,
    showPhone: false,
    allowDirectMessages: true,
    shareAttendance: true
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    // Profile initialization removed
  }, [status, session, router]);

  if (status === 'loading') {
    return <Loading />;
  }

  const handleSaveSettings = async () => {
    setIsLoading(true);
    setErrors({});
    
    try {
      // Validate form data
      const validationErrors: Record<string, string> = {};
      
      if (passwordData.new && passwordData.new !== passwordData.confirm) {
        validationErrors.password = 'Passwords do not match';
      }
      
      if (passwordData.new && passwordData.new.length < 8) {
        validationErrors.password = 'Password must be at least 8 characters';
      }
      
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        setIsLoading(false);
        return;
      }
      
      // Simulate API calls for different settings
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Reset password fields after successful update
      if (passwordData.new) {
        setPasswordData({ current: '', new: '', confirm: '' });
      }
      
      setIsLoading(false);
      setShowSuccessMessage(true);
      showNotification('success', 'Settings saved successfully!');
      
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
      
  } catch (error) {
      setIsLoading(false);
      setErrors({ general: 'Failed to save settings. Please try again.' });
      showNotification('error', 'Failed to save settings. Please try again.');
    }
  };

  // Profile image handlers removed

  const handleResetSettings = () => {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
      // Reset to defaults
      setNotificationSettings({
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        eventReminders: true,
        announcementAlerts: true,
        membershipUpdates: true,
        financialAlerts: false
      });
      
  // Appearance reset removed
      
      setSecurity({
        twoFactorEnabled: false,
        sessionTimeout: 60,
        passwordExpiry: 90,
        loginNotifications: true,
        deviceTrust: true
      });
      
      setPrivacy({
        profileVisibility: 'members',
        showEmail: false,
        showPhone: false,
        allowDirectMessages: true,
        shareAttendance: true
      });
      
      setPasswordData({ current: '', new: '', confirm: '' });
      setErrors({});
      
  // Appearance CSS reset removed
      
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      showNotification('success', 'All settings reset to default values!');
    }
  };

  const handleExportData = async () => {
    setIsLoading(true);
    
    try {
      // Simulate data export
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const exportData = {
        notificationSettings,
        security: { ...security, twoFactorEnabled: security.twoFactorEnabled },
  // appearance removed
        privacy,
        exportDate: new Date().toISOString(),
        version: '1.2.0'
      };
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `church-settings-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setIsLoading(false);
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      showNotification('success', 'Data exported successfully!');
      
    } catch (error) {
      setIsLoading(false);
      setErrors({ general: 'Failed to export data. Please try again.' });
      showNotification('error', 'Failed to export data. Please try again.');
    }
  };

  const handleDeleteAccount = () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      if (confirm('This will permanently delete all your data. Type "DELETE" to confirm.')) {
        // In a real app, this would call an API to delete the account
        alert('Account deletion would be processed. Redirecting to login...');
        // signOut({ callbackUrl: '/auth/signin' });
      }
    }
  };

  if (!session) {
    return <Loading />;
  }

  const tabs = [
    { id: 'notifications', name: 'Notifications', icon: BellIcon },
    { id: 'security', name: 'Security', icon: ShieldCheckIcon },
    { id: 'privacy', name: 'Privacy', icon: EyeIcon },
    { id: 'system', name: 'System', icon: CogIcon }
  ];

  return (
    <DashboardLayout>
      {/* Floating Notification */}
      {notificationBanner && (
        <div className="fixed top-24 right-4 z-50 animate-slide-in-right">
          <div className={`p-4 rounded-lg shadow-lg border max-w-sm backdrop-blur-sm transition-all duration-300 ${
            notificationBanner.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : notificationBanner.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <div className="flex items-center space-x-2">
              {notificationBanner.type === 'success' && <CheckCircleIcon className="w-5 h-5 text-green-600" />}
              {notificationBanner.type === 'error' && <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />}
              {notificationBanner.type === 'info' && <InformationCircleIcon className="w-5 h-5 text-blue-600" />}
              <p className="font-medium">{notificationBanner.message}</p>
              <button 
                onClick={() => setNotificationBanner(null)}
                className="transition-colors duration-300 text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className={`rounded-2xl p-8 text-white transition-all duration-300 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700`}>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="mb-6 lg:mb-0">
                <h1 className="text-3xl font-bold mb-2">Settings</h1>
                <p className={`text-lg text-purple-100`}>
                  Customize your account and application preferences
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleSaveSettings}
                  disabled={isLoading}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 bg-white hover:bg-gray-100 text-purple-600`}
                >
                  {isLoading ? (
                    <ArrowPathIcon className="w-5 h-5 animate-spin" />
                  ) : (
                    <CheckCircleIcon className="w-5 h-5" />
                  )}
                  <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
                </button>
                <button
                  onClick={handleResetSettings}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 bg-white/20 hover:bg-white/30 text-white`}
                >
                  <ArrowPathIcon className="w-5 h-5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {showSuccessMessage && (
          <div className={`mb-6 border rounded-xl p-4 transition-all duration-300 bg-green-50 border-green-200`}>
            <div className="flex items-center space-x-2">
              <CheckCircleIcon className="w-5 h-5 text-green-600" />
              <p className={`font-medium text-green-700`}>Settings saved successfully!</p>
            </div>
          </div>
        )}

        {/* Error Messages */}
        {errors.general && (
          <div className={`mb-6 border rounded-xl p-4 transition-all duration-300 bg-red-50 border-red-200`}>
            <div className="flex items-center space-x-2">
              <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
              <p className={`font-medium text-red-700`}>{errors.general}</p>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className={`rounded-2xl shadow-lg border p-6 transition-all duration-300 bg-white/80 backdrop-blur-sm border-white/20`}>
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-purple-600 text-white shadow-lg'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{tab.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-3">
            <div className={`card-enhanced glass-card rounded-2xl shadow-lg border p-8 transition-all duration-300 bg-white/80 backdrop-blur-sm border-white/20`}>
              
              {/* Profile tab removed */}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="space-y-8">
                  <div>
                    <h2 className={`text-2xl font-bold mb-2 transition-colors duration-300 text-gray-900`}>Notification Preferences</h2>
                    <p className={`transition-colors duration-300 text-gray-600`}>Choose how you want to receive notifications and updates.</p>
                  </div>

                  {/* Notification Methods */}
                  <div className={`rounded-xl p-6 transition-all duration-300 bg-gray-50`}>
                    <h3 className={`text-lg font-semibold mb-4 transition-colors duration-300 text-gray-900`}>Notification Methods</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <BellIcon className={`w-5 h-5 transition-colors duration-300 text-purple-600`} />
                          <div>
                            <p className={`font-medium transition-colors duration-300 text-gray-900`}>Email Notifications</p>
                            <p className={`text-sm transition-colors duration-300 text-gray-500`}>Receive notifications via email</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.emailNotifications}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, emailNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <DevicePhoneMobileIcon className="w-5 h-5 text-purple-600" />
                          <div>
                            <p className="font-medium text-gray-900">Push Notifications</p>
                            <p className="text-sm text-gray-500">Receive push notifications on your device</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.pushNotifications}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, pushNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <DevicePhoneMobileIcon className="w-5 h-5 text-purple-600" />
                          <div>
                            <p className="font-medium text-gray-900">SMS Notifications</p>
                            <p className="text-sm text-gray-500">Receive notifications via text message</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.smsNotifications}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, smsNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Notification Types */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Types</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Event Reminders</p>
                          <p className="text-sm text-gray-500">Get notified about upcoming events</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.eventReminders}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, eventReminders: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Announcement Alerts</p>
                          <p className="text-sm text-gray-500">Receive important church announcements</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.announcementAlerts}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, announcementAlerts: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Membership Updates</p>
                          <p className="text-sm text-gray-500">Get notified about membership changes</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.membershipUpdates}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, membershipUpdates: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Financial Alerts</p>
                          <p className="text-sm text-gray-500">Receive notifications about giving and finances</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.financialAlerts}
                            onChange={(e) => setNotificationSettings({ ...notificationSettings, financialAlerts: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Security Settings</h2>
                    <p className="text-gray-600">Manage your account security and authentication preferences.</p>
                  </div>

                  {/* Password Section */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Password</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordData.current}
                            onChange={(e) => {
                              setPasswordData({ ...passwordData, current: e.target.value });
                              if (errors.password) setErrors({ ...errors, password: '' });
                            }}
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent pr-12"
                            placeholder="Enter current password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                          <input
                            type="password"
                            value={passwordData.new}
                            onChange={(e) => {
                              setPasswordData({ ...passwordData, new: e.target.value });
                              if (errors.password) setErrors({ ...errors, password: '' });
                            }}
                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                              errors.password ? 'border-red-300' : 'border-gray-200'
                            }`}
                            placeholder="Enter new password"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                          <input
                            type="password"
                            value={passwordData.confirm}
                            onChange={(e) => {
                              setPasswordData({ ...passwordData, confirm: e.target.value });
                              if (errors.password) setErrors({ ...errors, password: '' });
                            }}
                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                              errors.password ? 'border-red-300' : 'border-gray-200'
                            }`}
                            placeholder="Confirm new password"
                          />
                        </div>
                      </div>
                      {errors.password && (
                        <p className="text-sm text-red-600">{errors.password}</p>
                      )}
                      {passwordData.new && (
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-blue-900 mb-2">Password Requirements:</h4>
                          <ul className="text-sm text-blue-800 space-y-1">
                            <li className={`flex items-center space-x-2 ${passwordData.new.length >= 8 ? 'text-green-600' : ''}`}>
                              <span className={`w-4 h-4 rounded-full ${passwordData.new.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                              <span>At least 8 characters</span>
                            </li>
                            <li className={`flex items-center space-x-2 ${/[A-Z]/.test(passwordData.new) ? 'text-green-600' : ''}`}>
                              <span className={`w-4 h-4 rounded-full ${/[A-Z]/.test(passwordData.new) ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                              <span>One uppercase letter</span>
                            </li>
                            <li className={`flex items-center space-x-2 ${/[0-9]/.test(passwordData.new) ? 'text-green-600' : ''}`}>
                              <span className={`w-4 h-4 rounded-full ${/[0-9]/.test(passwordData.new) ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                              <span>One number</span>
                            </li>
                            <li className={`flex items-center space-x-2 ${passwordData.new === passwordData.confirm && passwordData.confirm ? 'text-green-600' : ''}`}>
                              <span className={`w-4 h-4 rounded-full ${passwordData.new === passwordData.confirm && passwordData.confirm ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                              <span>Passwords match</span>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Two-Factor Authentication</h3>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="font-medium text-gray-900">Enable 2FA</p>
                        <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={security.twoFactorEnabled}
                          onChange={(e) => setSecurity({ ...security, twoFactorEnabled: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                      </label>
                    </div>
                    {security.twoFactorEnabled && (
                      <div className="border-t border-gray-200 pt-4">
                        <p className="text-sm text-gray-600 mb-3">Scan this QR code with your authenticator app:</p>
                        <div className="w-32 h-32 bg-white border border-gray-200 rounded-lg flex items-center justify-center mb-4">
                          <span className="text-gray-400 text-xs">QR Code</span>
                        </div>
                        <p className="text-xs text-gray-500">Or enter this code manually: ABCD-EFGH-IJKL-MNOP</p>
                      </div>
                    )}
                  </div>

                  {/* Session Management */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Management</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
                        <select
                          value={security.sessionTimeout}
                          onChange={(e) => setSecurity({ ...security, sessionTimeout: parseInt(e.target.value) })}
                          className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                          <option value={15}>15 minutes</option>
                          <option value={30}>30 minutes</option>
                          <option value={60}>1 hour</option>
                          <option value={120}>2 hours</option>
                          <option value={480}>8 hours</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Login Notifications</p>
                          <p className="text-sm text-gray-500">Get notified when someone logs into your account</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={security.loginNotifications}
                            onChange={(e) => setSecurity({ ...security, loginNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Appearance Tab removed */}

              {/* Privacy Tab */}
              {activeTab === 'privacy' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Privacy Settings</h2>
                    <p className="text-gray-600">Control how your information is shared and displayed.</p>
                  </div>

                  {/* Profile Visibility */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Visibility</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Who can see your profile?</label>
                      <select
                        value={privacy.profileVisibility}
                        onChange={(e) => setPrivacy({ ...privacy, profileVisibility: e.target.value as any })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="public">Everyone</option>
                        <option value="members">Church Members Only</option>
                        <option value="private">Private</option>
                      </select>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Show Email Address</p>
                          <p className="text-sm text-gray-500">Allow others to see your email address</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={privacy.showEmail}
                            onChange={(e) => setPrivacy({ ...privacy, showEmail: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Show Phone Number</p>
                          <p className="text-sm text-gray-500">Allow others to see your phone number</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={privacy.showPhone}
                            onChange={(e) => setPrivacy({ ...privacy, showPhone: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Communication */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Allow Direct Messages</p>
                          <p className="text-sm text-gray-500">Let other members send you direct messages</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={privacy.allowDirectMessages}
                            onChange={(e) => setPrivacy({ ...privacy, allowDirectMessages: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Share Attendance Records</p>
                          <p className="text-sm text-gray-500">Allow leaders to see your attendance history</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={privacy.shareAttendance}
                            onChange={(e) => setPrivacy({ ...privacy, shareAttendance: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* System Tab */}
              {activeTab === 'system' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">System Settings</h2>
                    <p className="text-gray-600">Manage system preferences and data options.</p>
                  </div>

                  {/* Data Management */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h3>
                    <div className="space-y-4">
                      <button 
                        onClick={handleExportData}
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 px-4 rounded-lg font-medium transition-colors text-left"
                      >
                        <div className="flex items-center space-x-3">
                          <DocumentTextIcon className="w-5 h-5" />
                          <div>
                            <p className="font-medium">Export My Data</p>
                            <p className="text-sm text-blue-100">Download a copy of all your data</p>
                          </div>
                        </div>
                      </button>
                      <button 
                        onClick={handleResetSettings}
                        disabled={isLoading}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 text-white py-3 px-4 rounded-lg font-medium transition-colors text-left"
                      >
                        <div className="flex items-center space-x-3">
                          <ArrowPathIcon className="w-5 h-5" />
                          <div>
                            <p className="font-medium">Reset All Settings</p>
                            <p className="text-sm text-yellow-100">Restore all settings to default values</p>
                          </div>
                        </div>
                      </button>
                      <button 
                        onClick={handleDeleteAccount}
                        disabled={isLoading}
                        className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-3 px-4 rounded-lg font-medium transition-colors text-left"
                      >
                        <div className="flex items-center space-x-3">
                          <TrashIcon className="w-5 h-5" />
                          <div>
                            <p className="font-medium">Delete Account</p>
                            <p className="text-sm text-red-100">Permanently delete your account and all data</p>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* System Information */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">System Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Application Version</p>
                        <p className="font-medium text-gray-900">1.2.0</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Last Login</p>
                        <p className="font-medium text-gray-900">Today at 2:30 PM</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Account Created</p>
                        <p className="font-medium text-gray-900">January 15, 2024</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Storage Used</p>
                        <p className="font-medium text-gray-900">2.3 MB</p>
                      </div>
                    </div>
                  </div>

                  {/* Support */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Support</h3>
                    <div className="space-y-3">
                      <button className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors">
                        <div className="flex items-center space-x-3">
                          <InformationCircleIcon className="w-5 h-5 text-gray-400" />
                          <span>Help & Documentation</span>
                        </div>
                      </button>
                      <button className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors">
                        <div className="flex items-center space-x-3">
                          <BellIcon className="w-5 h-5 text-gray-400" />
                          <span>Contact Support</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
