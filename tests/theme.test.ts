import { Colors } from '@/constants/theme';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(['light', 'dark'] as const)('%s theme contrast', (scheme) => {
  const c = Colors[scheme];
  const textPairs: [string, string, string][] = [
    ['text on background', c.text, c.background],
    ['text on element', c.text, c.backgroundElement],
    ['text on selected', c.text, c.backgroundSelected],
    ['secondary on background', c.textSecondary, c.background],
    ['secondary on element', c.textSecondary, c.backgroundElement],
    ['onAccent on accent', c.onAccent, c.accent],
    ['brass on background', c.brass, c.background],
    ['brass on element', c.brass, c.backgroundElement],
    ['danger on background', c.danger, c.background],
    ['accent on background', c.accent, c.background],
  ];
  test.each(textPairs)('%s is at least 4.5:1', (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
  test('border is at least 3:1 on background', () => {
    expect(contrast(c.border, c.background)).toBeGreaterThanOrEqual(3);
  });
});
