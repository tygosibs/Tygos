/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ColorTokens {
  background: string;
  surface: string;
  surfaceElevated: string;
  card: string;
  border: string;
  borderSubtle: string;
  heading: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  primaryHover: string;
  secondary: string;
  accent: string; // Orange CTA #FF7A00 (Max 10%)
  aiGlow: string; // Cyan #00BFFF (Small AI dots / eye accent only)
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  info: string;
  infoBg: string;
  inputBg: string;
  inputBorder: string;
  sidebarBg: string;
  headerBg: string;
}

export const TYGOS_DESIGN_TOKENS: {
  dark: ColorTokens;
  light: ColorTokens;
} = {
  // Day Mode (60% #F6EFE3 Beige Creamy, 30% #0A2A6B Navy Royal Dark, 10% #FF7A00 Orange)
  light: {
    background: '#F6EFE3', // 60% Beige Creamy
    surface: '#FFFDF8', // Warm White Card
    surfaceElevated: '#FFFDF8',
    card: '#FFFDF8',
    border: '#E4D8C5',
    borderSubtle: '#EFE6D8',
    heading: '#0A2A6B', // 30% Royal Dark Navy
    textPrimary: '#2E2A26', // Dark Warm Body
    textSecondary: '#6B665E', // Secondary Warm Muted
    textMuted: '#8B847A',
    primary: '#0A2A6B', // Navy Button
    primaryText: '#FFFDF8', // White text on Navy button
    primaryHover: '#10398C',
    secondary: '#12264E',
    accent: '#FF7A00', // 10% CTA Orange
    aiGlow: '#00BFFF', // Small AI indicator dot only
    success: '#15803D',
    successBg: '#ECFDF3',
    warning: '#D97706',
    warningBg: '#FFF8EB',
    danger: '#B91C1C',
    dangerBg: '#FEF2F2',
    info: '#0A2A6B',
    infoBg: '#EEF2FA',
    inputBg: '#F6EFE3',
    inputBorder: '#D8CBB7',
    sidebarBg: '#FFFDF8',
    headerBg: 'rgba(255, 253, 248, 0.96)',
  },
  // Night Mode (#071A3D Deep Night Navy, #12264E Navy Card, #F6EFE3 Beige Headings, #FF7A00 Orange CTA)
  dark: {
    background: '#071A3D', // Deep Night Navy
    surface: '#12264E', // Navy Card
    surfaceElevated: '#173062',
    card: '#12264E',
    border: '#203B70',
    borderSubtle: '#18305E',
    heading: '#F6EFE3', // High contrast Beige Creamy on Navy
    textPrimary: '#C9D2E8', // Light Blue-Grey Body
    textSecondary: '#8A9AB8', // Secondary Night Text
    textMuted: '#6D80A4',
    primary: '#F6EFE3', // Beige Button in Night Mode
    primaryText: '#0A2A6B', // Navy Text on Beige Button
    primaryHover: '#FFFDF8',
    secondary: '#0A2A6B',
    accent: '#FF7A00', // 10% CTA Orange
    aiGlow: '#00BFFF', // Small AI indicator dot only
    success: '#34D399',
    successBg: 'rgba(52, 211, 153, 0.14)',
    warning: '#FBBF24',
    warningBg: 'rgba(251, 191, 36, 0.14)',
    danger: '#FB7185',
    dangerBg: 'rgba(251, 113, 133, 0.14)',
    info: '#00BFFF',
    infoBg: 'rgba(0, 191, 255, 0.12)',
    inputBg: '#071A3D',
    inputBorder: '#24417A',
    sidebarBg: '#0D1F44',
    headerBg: 'rgba(13, 31, 68, 0.96)',
  },
};
