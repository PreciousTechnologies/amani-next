'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
import ProfileAvatar from '@/components/ProfileAvatar';
import { useProfile } from '@/contexts/ProfileContext';
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  CalendarIcon,
  CheckCircleIcon,
  PencilIcon,
  PhotoIcon,
  ClockIcon,
  StarIcon,
  ShieldCheckIcon,
  CakeIcon,
  XMarkIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import {
  UserIcon as UserIconSolid,
  StarIcon as StarIconSolid,
} from '@heroicons/react/24/solid';

// Profile data interface matching database fields
interface UserProfile {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  sirName?: string;
  age?: number;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  email: string;
  phone?: string;
  profileImage?: string;
  role: 'ADMIN' | 'LEADER' | 'EVANGELIST' | 'MEMBER';
  zone?: string;
  zoneId?: number;
  joinDate: string;
  status: 'active' | 'inactive';
  attendance: {
    total: number;
    thisMonth: number;
    percentage: number;
  };
  contributions: {
    events: number;
    services: number;
    outreach: number;
  };
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { profileImage, updateProfileImage, removeProfileImage, setProfileImage } = useProfile();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    if (session?.user) {
      loadProfile();
    }
  }, [session, status, router]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/profile');
      const data = await response.json();
      
      if (data.success) {
        setProfile(data.data);
        setEditedProfile(data.data);
        // Update the profile image in context
        if (data.data.profileImage) {
          setProfileImage(data.data.profileImage);
        }
      } else {
        showNotification('error', 'Failed to load profile data');
      }
    } catch (error) {
      console.error('Profile load error:', error);
      showNotification('error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      setIsLoading(true);
      await updateProfileImage(file);
      showNotification('success', 'Profile image updated successfully!');
      setShowImageUpload(false);
      // Reload profile to get the updated image URL from database
      await loadProfile();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload image';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageRemove = async () => {
    try {
      await removeProfileImage();
      showNotification('success', 'Profile image removed successfully!');
      setShowImageUpload(false);
      // Reload profile to update the image
      await loadProfile();
    } catch (error) {
      showNotification('error', 'Failed to remove profile image');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleImageUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleSaveProfile = async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedProfile),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setProfile({ ...profile!, ...data.data });
        setIsEditing(false);
        showNotification('success', 'Profile updated successfully!');
      } else {
        showNotification('error', data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      showNotification('error', 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'LEADER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'EVANGELIST':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active'
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setEditedProfile(profile || {});
    }
    setIsEditing(!isEditing);
  };

  if (status === 'loading' || loading) {
    return <Loading />;
  }

  if (!session || !profile) {
    return null;
  }

  return (
    <DashboardLayout 
      title="My Profile" 
      subtitle="Manage your personal information and church involvement"
    >
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border max-w-md transform transition-all duration-300 ${
          notification.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
          notification.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
          'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          <div className="flex items-center space-x-2">
            <div className="flex-shrink-0">
              {notification.type === 'success' ? (
                <CheckCircleIcon className="w-5 h-5" />
              ) : notification.type === 'error' ? (
                <XMarkIcon className="w-5 h-5" />
              ) : (
                <ArrowPathIcon className="w-5 h-5" />
              )}
            </div>
            <p className="text-sm font-medium">{notification.message}</p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <ProfileAvatar 
                  size="extra-large" 
                  className="ring-4 ring-white/50" 
                  userName={profile.name}
                  profileImage={profile.profileImage}
                />
                <button
                  onClick={() => setShowImageUpload(true)}
                  className="absolute -bottom-2 -right-2 p-2 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-colors"
                >
                  <PhotoIcon className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900">{profile.name}</h1>
                <div className="flex flex-wrap items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleColor(profile.role)}`}>
                    {profile.role}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(profile.status)}`}>
                    {profile.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                  {profile.zone && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium border bg-indigo-100 text-indigo-800 border-indigo-200">
                      Zone: {profile.zone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-4 md:mt-0">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSaveProfile}
                    disabled={isLoading}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                  >
                    {isLoading ? (
                      <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircleIcon className="w-4 h-4" />
                    )}
                    <span>Save Changes</span>
                  </button>
                  <button
                    onClick={handleEditToggle}
                    className="px-6 py-2 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors flex items-center space-x-2"
                  >
                    <XMarkIcon className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleEditToggle}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Info */}
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <UserIcon className="w-5 h-5 mr-2 text-indigo-600" />
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.name || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl">
                      <span>{profile.name}</span>
                    </div>
                  )}
                </div>

                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.firstName || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, firstName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl">
                      <span>{profile.firstName || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Middle Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Middle Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.middleName || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, middleName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl">
                      <span>{profile.middleName || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Sir Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sir Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.sirName || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, sirName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl">
                      <span>{profile.sirName || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Age */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedProfile.age || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, age: parseInt(e.target.value) || undefined })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl">
                      <span>{profile.age || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  {isEditing ? (
                    <select
                      value={editedProfile.gender || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, gender: e.target.value as 'MALE' | 'FEMALE' | 'OTHER' || undefined })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl">
                      <span>{profile.gender || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-xl flex items-center">
                    <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span>{profile.email}</span>
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editedProfile.phone || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-xl flex items-center">
                      <PhoneIcon className="w-5 h-5 text-gray-400 mr-2" />
                      <span>{profile.phone || 'Not provided'}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Church Info & Stats */}
          <div className="space-y-8">
            {/* Church Information */}
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <ShieldCheckIcon className="w-5 h-5 mr-2 text-indigo-600" />
                Church Info
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Role:</span>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getRoleColor(profile.role)}`}>
                    {profile.role}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Zone:</span>
                  <span className="text-sm text-gray-900">{profile.zone || 'Not assigned'}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Join Date:</span>
                  <span className="text-sm text-gray-900 flex items-center">
                    <CalendarIcon className="w-4 h-4 mr-1" />
                    {new Date(profile.joinDate).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Status:</span>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(profile.status)}`}>
                    {profile.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance & Statistics */}
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <StarIcon className="w-5 h-5 mr-2 text-indigo-600" />
                Statistics
              </h2>

              <div className="space-y-6">
                {/* Attendance */}
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-3">Attendance</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total:</span>
                      <span className="font-medium">{profile.attendance.total}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>This Month:</span>
                      <span className="font-medium">{profile.attendance.thisMonth}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-indigo-600 h-2 rounded-full transition-all" 
                        style={{ width: `${Math.min(profile.attendance.percentage, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      {profile.attendance.percentage}% attendance rate
                    </div>
                  </div>
                </div>

                {/* Contributions */}
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-3">Contributions</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Events Created:</span>
                      <span className="font-medium">{profile.contributions.events}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Services Attended:</span>
                      <span className="font-medium">{profile.contributions.services}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Outreach Activities:</span>
                      <span className="font-medium">{profile.contributions.outreach}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Upload Modal */}
      {showImageUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Update Profile Picture</h3>
              <button
                onClick={() => setShowImageUpload(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-300 hover:border-indigo-400'
              }`}
            >
              <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-4">
                Drag and drop an image here, or click to select
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                className="hidden"
                id="imageUpload"
              />
              <label
                htmlFor="imageUpload"
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors"
              >
                Choose Image
              </label>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleImageRemove}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Remove Image
              </button>
              <button
                onClick={() => setShowImageUpload(false)}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
