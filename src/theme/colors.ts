import { Platform, ViewStyle } from 'react-native';

export interface ThemeColors {
  mode: 'light' | 'dark';
  primary: string;
  primaryDark: string;
  primaryLight: string;
  gradient: [string, string];
  background: string;
  surface: string;
  surfaceElevated: string;
  textMain: string;
  textMuted: string;
  border: string;
  cardBorder: string;
  tabBarBg: string;
  status: {
    pending: string;
    inProgress: string;
    resolved: string;
  };
  semantic: {
    success: string;
    successLight: string;
    warning: string;
    warningLight: string;
    danger: string;
    dangerLight: string;
    info: string;
    infoLight: string;
  };
  shadow: string;
  iconPrimary: string;
  iconMuted: string;
}

export const lightTheme: ThemeColors = {
  mode: 'light',
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#EEF2FF',
  gradient: ['#4F46E5', '#7C3AED'],
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  textMain: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  cardBorder: 'rgba(15, 23, 42, 0.06)',
  tabBarBg: 'rgba(255, 255, 255, 0.96)',
  status: {
    pending: '#F59E0B',
    inProgress: '#3B82F6',
    resolved: '#10B981',
  },
  semantic: {
    success: '#16A34A',
    successLight: '#DCFCE7',
    warning: '#D97706',
    warningLight: '#FEF3C7',
    danger: '#DC2626',
    dangerLight: '#FEE2E2',
    info: '#0284C7',
    infoLight: '#E0F2FE',
  },
  shadow: '#1E1B4B',
  iconPrimary: '#4F46E5',
  iconMuted: '#94A3B8',
};

export const darkTheme: ThemeColors = {
  mode: 'dark',
  primary: '#6366F1',
  primaryDark: '#4338CA',
  primaryLight: 'rgba(99, 102, 241, 0.18)',
  gradient: ['#4F46E5', '#6D28D9'],
  background: '#0B1120',
  surface: '#151F32',
  surfaceElevated: '#1E293B',
  textMain: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#263248',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  tabBarBg: 'rgba(21, 31, 50, 0.96)',
  status: {
    pending: '#FBBF24',
    inProgress: '#60A5FA',
    resolved: '#34D399',
  },
  semantic: {
    success: '#4ADE80',
    successLight: 'rgba(34, 197, 94, 0.16)',
    warning: '#FBBF24',
    warningLight: 'rgba(245, 158, 11, 0.16)',
    danger: '#F87171',
    dangerLight: 'rgba(239, 68, 68, 0.16)',
    info: '#38BDF8',
    infoLight: 'rgba(14, 165, 233, 0.16)',
  },
  shadow: '#000000',
  iconPrimary: '#818CF8',
  iconMuted: '#64748B',
};

// Light mode mein soft shadow aur Dark mode mein subtle border ke liye reusable helper
export const getCardElevation = (theme: ThemeColors): ViewStyle => {
  if (theme.mode === 'dark') {
    return {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    };
  }

  return {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    ...Platform.select({
      ios: {
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
      },
      android: {
        elevation: 3,
      },
    }),
  };
};