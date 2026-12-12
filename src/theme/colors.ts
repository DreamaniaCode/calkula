export interface ThemeColors {
  background: string;
  ambientGradient: readonly [string, string, string];
  card: string;
  cardElevated: string;
  glassBg: readonly [string, string];
  glassBorder: string;
  glossHighlight: string;
  border: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  text: string;
  textMuted: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  roleGradients: {
    employee: readonly [string, string, string];
    patron: readonly [string, string, string];
    state_employee: readonly [string, string, string];
  };
  roleAccents: {
    employee: string;
    patron: string;
    state_employee: string;
  };
  tabBlurBg: string;
  segments: {
    net: string;
    cnss: string;
    amo: string;
    cimr: string;
    ir: string;
    mutuelle: string;
  };
}

export const LIGHT_COLORS: ThemeColors = {
  background: '#F0F9F8',
  ambientGradient: ['#E6FFFA', '#F4F7F9', '#EEF2FF'],
  card: 'rgba(255, 255, 255, 0.88)',
  cardElevated: 'rgba(255, 255, 255, 0.96)',
  glassBg: ['rgba(255, 255, 255, 0.96)', 'rgba(255, 255, 255, 0.72)'],
  glassBorder: 'rgba(15, 118, 110, 0.16)',
  glossHighlight: 'rgba(255, 255, 255, 0.9)',
  border: 'rgba(15, 23, 42, 0.1)',
  primary: '#0F766E',
  primarySoft: 'rgba(15, 118, 110, 0.12)',
  primaryText: '#FFFFFF',
  accent: '#D97706',
  accentSoft: 'rgba(217, 119, 6, 0.14)',
  text: '#0F172A',
  textMuted: '#475569',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  roleGradients: {
    employee: ['#0D9488', '#0F766E', '#115E59'],
    patron: ['#2563EB', '#1D4ED8', '#1E3A8A'],
    state_employee: ['#047857', '#065F46', '#064E3B'],
  },
  roleAccents: {
    employee: '#0F766E',
    patron: '#1D4ED8',
    state_employee: '#047857',
  },
  tabBlurBg: 'rgba(255, 255, 255, 0.84)',
  segments: {
    net: '#10B981',
    cnss: '#3B82F6',
    amo: '#06B6D4',
    cimr: '#8B5CF6',
    ir: '#F59E0B',
    mutuelle: '#EC4899',
  },
};

export const DARK_COLORS: ThemeColors = {
  background: '#060B18',
  ambientGradient: ['#0B1F38', '#060B18', '#07171B'],
  card: 'rgba(19, 28, 49, 0.82)',
  cardElevated: 'rgba(26, 38, 66, 0.9)',
  glassBg: ['rgba(255, 255, 255, 0.11)', 'rgba(255, 255, 255, 0.03)'],
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  glossHighlight: 'rgba(255, 255, 255, 0.28)',
  border: 'rgba(255, 255, 255, 0.12)',
  primary: '#14B8A6',
  primarySoft: 'rgba(20, 184, 166, 0.18)',
  primaryText: '#042F2E',
  accent: '#F59E0B',
  accentSoft: 'rgba(245, 158, 11, 0.18)',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  roleGradients: {
    employee: ['#0D9488', '#0F766E', '#0A3B38'],
    patron: ['#2563EB', '#1D4ED8', '#172554'],
    state_employee: ['#059669', '#065F46', '#022C22'],
  },
  roleAccents: {
    employee: '#14B8A6',
    patron: '#60A5FA',
    state_employee: '#34D399',
  },
  tabBlurBg: 'rgba(10, 17, 34, 0.85)',
  segments: {
    net: '#10B981',
    cnss: '#3B82F6',
    amo: '#06B6D4',
    cimr: '#8B5CF6',
    ir: '#F59E0B',
    mutuelle: '#EC4899',
  },
};
