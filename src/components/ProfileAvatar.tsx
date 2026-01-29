'use client';

import React, { useState } from 'react';
import { UserIcon } from '@heroicons/react/24/outline';
import { useProfile } from '@/contexts/ProfileContext';

interface ProfileAvatarProps {
  userEmail?: string;
  userName?: string;
  profileImage?: string;
  size?: 'small' | 'medium' | 'large' | 'extra-large';
  className?: string;
  fallbackColor?: string;
}

const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  userEmail,
  userName,
  profileImage: propProfileImage,
  size = 'medium',
  className = '',
  fallbackColor = 'from-indigo-500 to-indigo-600'
}) => {
  const { profileImage: contextProfileImage, getUserProfileImage } = useProfile();
  const [imageError, setImageError] = useState(false);
  
  // Image selection rules (per-user, not global):
  // 1) If a profileImage prop is passed, use it.
  // 2) If a userEmail is provided, use the stored image for that email (if any).
  // 3) If no userEmail is provided (likely the current user context), use the context image.
  const finalProfileImage = (
    propProfileImage ??
    (userEmail ? getUserProfileImage(userEmail) : null) ??
    (!userEmail ? contextProfileImage : null)
  );

  // Generate initials from first and last parts of the name
  const computeInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    const first = parts[0]?.charAt(0) ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    const letters = (first + last).toUpperCase();
    return letters || 'U';
  };
  const initials = computeInitials(userName);

  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-12 h-12',
    large: 'w-16 h-16',
    'extra-large': 'w-20 h-20'
  };

  const iconSizes = {
    small: 'w-4 h-4',
    medium: 'w-6 h-6',
    large: 'w-8 h-8',
    'extra-large': 'w-10 h-10'
  };

  const textSizes = {
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-base',
    'extra-large': 'text-lg'
  };

  return (
    <div className={`${sizeClasses[size]} bg-gradient-to-br ${fallbackColor} rounded-full flex items-center justify-center shadow-lg overflow-hidden relative ${className}`}>
      {finalProfileImage && !imageError ? (
        <img 
          src={finalProfileImage} 
          alt={userName || 'Profile'} 
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
          crossOrigin="anonymous"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white">
          {userName ? (
            <span className={`font-bold ${textSizes[size]}`}>
              {initials}
            </span>
          ) : (
            <UserIcon className={iconSizes[size]} />
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileAvatar;
