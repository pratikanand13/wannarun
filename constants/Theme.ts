/**
 * Theme Constants
 * Centralized design tokens for consistent styling across the app
 */

export const Theme = {
  // Brand Colors
  colors: {
    primary: '#ADFF2F',      // Lime green - primary brand color
    accent: '#FF6B35',       // Orange - accent/fire color
    info: '#3478F6',         // Blue - informational
    purple: '#8B5CF6',       // Purple - secondary actions
    warning: '#FF9500',      // Orange - warnings/achievements
    danger: '#FF3B30',       // Red - destructive actions
    
    // Backgrounds
    bgPrimary: '#0A1628',    // Dark blue background
    bgSecondary: '#000000',  // Pure black background
    bgCard: 'rgba(255,255,255,0.05)',  // Card background
    bgCardHover: 'rgba(255,255,255,0.08)',
    
    // Text
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255,255,255,0.6)',
    textTertiary: 'rgba(255,255,255,0.3)',
    
    // Borders
    border: 'rgba(255,255,255,0.1)',
    borderLight: 'rgba(255,255,255,0.05)',
    
    // Overlays
    overlay: 'rgba(0,0,0,0.8)',
  },
  
  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  
  // Border Radius
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
  },
  
  // Shadows
  shadows: {
    primary: {
      shadowColor: '#ADFF2F',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 15,
      elevation: 8,
    },
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
  },
  
  // Typography
  fontSize: {
    xs: 11,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    xxxl: 24,
    huge: 28,
  },
  
  // Font Weights (as strings for React Native)
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

// Color variants for different stat types
export const StatColors = {
  distance: {
    bg: 'rgba(173, 255, 47, 0.1)',
    border: '#ADFF2F',
    text: '#ADFF2F',
  },
  time: {
    bg: 'rgba(52, 120, 246, 0.1)',
    border: '#3478F6',
    text: '#3478F6',
  },
  calories: {
    bg: 'rgba(255, 107, 53, 0.1)',
    border: '#FF6B35',
    text: '#FF6B35',
  },
  pace: {
    bg: 'rgba(139, 92, 246, 0.1)',
    border: '#8B5CF6',
    text: '#8B5CF6',
  },
  default: {
    bg: 'rgba(255,255,255,0.05)',
    border: 'rgba(255,255,255,0.1)',
    text: '#FFFFFF',
  },
};

export type StatColorVariant = keyof typeof StatColors;
