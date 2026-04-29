export const COLORS = {
  bg: '#ffffff',
  surface: '#f5f5f5',
  surfaceHigh: '#ebebeb',
  border: '#e0e0e0',
  borderLight: '#d0d0d0',
  text: '#0a0a0a',
  textSec: '#555555',
  textTer: '#999999',
  danger: '#cc3333',
  success: '#2d8a4e',
  work:     { bg: '#f0f0f0', text: '#111111' },
  social:   { bg: '#e8e8e8', text: '#111111' },
  finance:  { bg: '#f5f5f5', text: '#111111' },
  personal: { bg: '#ececec', text: '#111111' },
  other:    { bg: '#e5e5e5', text: '#444444' },
};

export const CATEGORIES = ['Work', 'Social', 'Finance', 'Personal', 'Other'];

export const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  Work:     COLORS.work,
  Social:   COLORS.social,
  Finance:  COLORS.finance,
  Personal: COLORS.personal,
  Other:    COLORS.other,
};
