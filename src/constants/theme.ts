import { Platform } from 'react-native';

/**
 * KaaLignment tokens: ink emerald, restrained warm brass, off-white for long reads.
 * Contrast of every text/background pair used in the app is asserted in tests/theme.test.ts.
 */
export const Colors = {
  light: {
    text: '#10201C',
    background: '#F6F3EA',
    backgroundElement: '#E9E5D8',
    backgroundSelected: '#DCD6C4',
    textSecondary: '#4A5A54',
    accent: '#1F4D42',
    onAccent: '#F6F3EA',
    brass: '#6E5119',
    danger: '#9B2C1F',
    border: '#737B72',
  },
  dark: {
    text: '#F4F1E8',
    background: '#0E1A17',
    backgroundElement: '#16302A',
    backgroundSelected: '#1F4239',
    textSecondary: '#B9C4BC',
    accent: '#C9A45C',
    onAccent: '#1A1408',
    brass: '#C9A45C',
    danger: '#F2A199',
    border: '#6F8A80',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
