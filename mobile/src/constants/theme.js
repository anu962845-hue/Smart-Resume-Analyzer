export const LIGHT_THEME = {
  isDark: false,
  background: '#F4F7FF',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2FF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  accent: '#7C3AED',
  accentLight: '#EDE9FE',
  border: '#E2E8F0',
  success: '#16A34A',
  successBg: '#DCFCE7',
  warning: '#D97706',
  warningBg: '#FEF3C7',
  danger: '#DC2626',
  dangerBg: '#FEE2E2',
  gradient: ['#2563EB', '#5B21B6'],
  gradientSoft: ['#EFF6FF', '#F5F3FF'],
  tabBarBg: '#FFFFFF',
  shadowColor: '#1E293B',
};

export const DARK_THEME = {
  isDark: true,
  background: '#0B1120',
  surface: '#131C31',
  surfaceAlt: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  accent: '#8B5CF6',
  accentLight: '#2E1065',
  border: '#26334D',
  success: '#22C55E',
  successBg: '#14532D',
  warning: '#F59E0B',
  warningBg: '#451A03',
  danger: '#EF4444',
  dangerBg: '#450A0A',
  gradient: ['#1D4ED8', '#6D28D9'],
  gradientSoft: ['#172554', '#2E1065'],
  tabBarBg: '#131C31',
  shadowColor: '#000000',
};

export function getScoreColor(score, theme) {
  if (score >= 90) return theme.success;
  if (score >= 75) return theme.primary;
  if (score >= 50) return theme.warning;
  return theme.danger;
}

export function getScoreLabel(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Very Good';
  if (score >= 50) return 'Needs Improvement';
  return 'Poor';
}
