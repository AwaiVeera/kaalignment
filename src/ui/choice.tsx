import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ChoiceGroupProps<T extends string | number | boolean> {
  label: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (value: T) => void;
}

/** Single-choice list with radio semantics and large touch targets. */
export function ChoiceGroup<T extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
}: ChoiceGroupProps<T>) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      <ThemedText type="smallBold">{label}</ThemedText>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="radio"
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                borderColor: selected ? theme.accent : theme.border,
                backgroundColor: selected || pressed ? theme.backgroundSelected : theme.backgroundElement,
              },
            ]}>
            <View style={[styles.dot, { borderColor: theme.text }]}>
              {selected && <View style={[styles.dotFill, { backgroundColor: theme.text }]} />}
            </View>
            <ThemedText style={styles.optionLabel}>{option.label}</ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  option: {
    minHeight: 56,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  optionLabel: { fontSize: 17, fontWeight: 600, flexShrink: 1 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dotFill: { width: 10, height: 10, borderRadius: 5 },
});
