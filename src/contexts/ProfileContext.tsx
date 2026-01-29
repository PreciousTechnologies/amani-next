'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from 'next-auth/react';

interface ProfileContextType {
  profileImage: string | null;
  setProfileImage: (image: string | null) => void;
  updateProfileImage: (file: File) => Promise<void>;
  removeProfileImage: () => Promise<void>;
  getUserProfileImage: (userEmail: string) => string | null;
  setUserProfileImage: (userEmail: string, imageUrl: string | null) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

interface ProfileProviderProps {
  children: ReactNode;
}

export const ProfileProvider: React.FC<ProfileProviderProps> = ({ children }) => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userProfileImages, setUserProfileImages] = useState<Record<string, string>>({});
  const { data: session } = useSession();

  // Load profile image from localStorage on mount
  useEffect(() => {
    if (session?.user?.email) {
      const savedImage = localStorage.getItem(`profile_image_${session.user.email}`);
      if (savedImage) {
        setProfileImage(savedImage);
      }
    }
    
    // Load all user profile images from localStorage
    const allUserImages: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('profile_image_')) {
        const email = key.replace('profile_image_', '');
        const imageUrl = localStorage.getItem(key);
        if (imageUrl) {
          allUserImages[email] = imageUrl;
        }
      }
    }
    setUserProfileImages(allUserImages);
  }, [session?.user?.email]);

  // Get a user's profile image by email
  const getUserProfileImage = (userEmail: string): string | null => {
    return userProfileImages[userEmail] || null;
  };

  // Set a user's profile image
  const setUserProfileImage = (userEmail: string, imageUrl: string | null) => {
    if (imageUrl) {
      localStorage.setItem(`profile_image_${userEmail}`, imageUrl);
      setUserProfileImages(prev => ({ ...prev, [userEmail]: imageUrl }));
    } else {
      localStorage.removeItem(`profile_image_${userEmail}`);
      setUserProfileImages(prev => {
        const updated = { ...prev };
        delete updated[userEmail];
        return updated;
      });
    }
  };

  // Update profile image using API
  const updateProfileImage = async (file: File): Promise<void> => {
    return new Promise(async (resolve, reject) => {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        reject(new Error('Image size must be less than 2MB'));
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file'));
        return;
      }

      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/uploads/profile', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (data.success) {
          setProfileImage(data.url);
          // Also save to localStorage as backup
          if (session?.user?.email) {
            localStorage.setItem(`profile_image_${session.user.email}`, data.url);
          }
          resolve();
        } else {
          reject(new Error(data.message || 'Failed to upload image'));
        }
      } catch (error) {
        reject(new Error('Failed to upload image'));
      }
    });
  };

  // Remove profile image using API
  const removeProfileImage = async () => {
    try {
      const response = await fetch('/api/uploads/profile', {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        setProfileImage(null);
        if (session?.user?.email) {
          localStorage.removeItem(`profile_image_${session.user.email}`);
        }
      } else {
        throw new Error(data.message || 'Failed to remove image');
      }
    } catch (error) {
      console.error('Error removing profile image:', error);
      // Still remove from local state even if API fails
      setProfileImage(null);
      if (session?.user?.email) {
        localStorage.removeItem(`profile_image_${session.user.email}`);
      }
    }
  };

  const value = {
    profileImage,
    setProfileImage,
    updateProfileImage,
    removeProfileImage,
    getUserProfileImage,
    setUserProfileImage,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};
