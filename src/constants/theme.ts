/**
 * BillZen Design System Constants & Tokens
 * Professional, clean fintech & small business visual foundation.
 */

export const Colors = {
  // Brand & Primary
  primary: '#2563EB', // Primary Blue
  primaryHover: '#1D4ED8', // Darker Blue
  primaryDark: '#0F172A', // Dark Navy
  primaryBg: '#EFF6FF', // Soft Blue Background Tint
  primaryBorder: '#BFDBFE', // Light Blue Border

  // Accent & Status
  success: '#10B981', // Success Green
  successLight: '#D1FAE5', // Soft Green Tint
  successDark: '#065F46',

  warning: '#F59E0B', // Amber (Pending / Attention)
  warningLight: '#FEF3C7',
  warningDark: '#92400E',

  danger: '#EF4444', // Crimson Red (Overdue / Delete)
  dangerLight: '#FEE2E2',
  dangerDark: '#991B1B',

  info: '#0284C7', // Sky Blue
  infoLight: '#E0F2FE',

  // Neutrals & Slate
  slate900: '#0F172A', // Primary Text / Dark Navy
  slate800: '#1E293B', // Secondary Dark
  slate700: '#334155', // Body High-Contrast
  slate600: '#475569', // Secondary Text / Body
  slate500: '#64748B', // Muted Text / Placeholders
  slate400: '#94A3B8', // Inactive Elements
  slate300: '#CBD5E1', // Heavy Borders
  slate200: '#E2E8F0', // Card Borders / Dividers
  slate100: '#F1F5F9', // Subtle Surface / Input Fill
  slate50: '#F8FAFC', // App Background

  // Base
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Semantic Surface Tokens
  background: '#F8FAFC',
  card: '#FFFFFF',
  cardSecondary: '#F1F5F9',
  border: '#E2E8F0',
  borderFocus: '#2563EB',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',
};

export const Typography = {
  sizes: {
    // Semantic scale
    caption: 12,
    captionLg: 13,
    bodySm: 14,
    body: 15,
    bodyLg: 16,
    sectionTitle: 17,
    sectionTitleLg: 18,
    pageTitle: 22,
    pageTitleLg: 24,
    display: 28,
    hero: 34,

    // Step aliases
    xs: 12,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
};

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
};

export const BorderRadius = {
  none: 0,
  xs: 4,
  sm: 8, // small: 8
  md: 12, // medium: 12
  lg: 16, // large: 16
  xl: 20, // extra large: 20
  xxl: 28,
  full: 9999,
};

export const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
};

export const AppConfig = {
  appName: 'BillZen',
  tagline: 'Simple. Offline. Professional.',
  version: '1.0.0',
  defaultCurrency: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
  },
  supportedCurrencies: [
    { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
    { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
    { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal' },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  ],
};

