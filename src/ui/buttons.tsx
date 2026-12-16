import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  busy?: boolean;
  tone?: 'default' | 'danger';
};

/** One per screen. Pressed state is synchronous and never waits on async work. */
export function PrimaryButton({ label, busy, disabled, ...rest }: ButtonProps) {
  const theme = useTheme();
  const inactive = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: theme.accent },
        pressed && styles.pressed,
        inactive && styles.inactive,
      ]}
      {...rest}>
      <Text style={[styles.label, { color: theme.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, busy, disabled, tone = 'default', ...rest }: ButtonProps) {
  const theme = useTheme();
  const inactive = disabled || busy;
  const color = tone === 'danger' ? theme.danger : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        styles.outline,
        { borderColor: tone === 'danger' ? theme.danger : theme.border },
        pressed && { backgroundColor: theme.backgroundSelected },
        inactive && styles.inactive,
      ]}
      {...rest}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three - 4,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: { borderWidth: 1.5, backgroundColor: 'transparent' },
  label: { fontSize: 17, lineHeight: 24, fontWeight: 700, textAlign: 'center' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.985 }] },
  inactive: { opacity: 0.45 },
});
