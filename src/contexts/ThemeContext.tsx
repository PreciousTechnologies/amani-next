'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface AppearanceSettings {
  theme: 'light';
  colorScheme: 'purple';
  fontSize: 'medium';
  compactMode: false;
  animations: true;
}

interface ThemeContextType {
  appearance: AppearanceSettings;
  setAppearance: (settings: AppearanceSettings) => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const defaultAppearance: AppearanceSettings = {
  theme: 'light',
  colorScheme: 'purple',
  fontSize: 'medium',
  compactMode: false,
  animations: true
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearanceState] = useState<AppearanceSettings>(defaultAppearance);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Always initialize with defaults (no persistence)
  useEffect(() => {
    setAppearanceState(defaultAppearance);
  }, []);

  // Apply theme changes
  useEffect(() => {
    const root = document.documentElement;
    // Force light mode only
    root.classList.remove('dark');
    root.classList.remove('compact-mode');
    root.classList.remove('no-animations');
    setIsDarkMode(false);

    // Apply default color scheme (purple)
    const colorMap = {
      blue: { primary: '#2563eb', accent: '#3b82f6' },
      green: { primary: '#059669', accent: '#10b981' },
      purple: { primary: '#7c3aed', accent: '#8b5cf6' },
      orange: { primary: '#ea580c', accent: '#f97316' }
    };

    const colors = colorMap['purple'];
    if (colors) {
      root.style.setProperty('--color-primary', colors.primary);
      root.style.setProperty('--color-accent', colors.accent);
    }

    // Lock base font size/light defaults
    root.style.setProperty('--base-font-size', '16px');

    // Apply transition class for smooth theme changes
    root.classList.add('color-transition');
  }, [appearance]);

  const setAppearance = (_settings: AppearanceSettings) => {
    // No-op, but keep API stable
    setAppearanceState(defaultAppearance);
  };

  return (
    <ThemeContext.Provider value={{ appearance, setAppearance, isDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
