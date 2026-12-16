import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useMemberRedirect } from '@/features/onboarding/gate';
import type { CheckInAnswer } from '@/features/session/store';
import { useTheme } from '@/hooks/use-theme';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Loading } from '@/ui/loading';
import { Eyebrow, Heading, Screen } from '@/ui/screen';

const OPTIONS: { value: Exclude<CheckInAnswer, 'skipped'>; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'steady', label: 'Steady' },
  { value: 'high', label: 'High' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

/** D02 · Daily check-in. Manual only; never required. */
export default function CheckIn() {
  const { ready, recordCheckIn } = useAppState();
  const memberRedirect = useMemberRedirect();
  const router = useRouter();
  const theme = useTheme();
  const [choice, setChoice] = useState<CheckInAnswer | null>(null);

  if (!ready) return <Loading />;
  if (memberRedirect) return <Redirect href={memberRedirect} />;

  function finish(answer: CheckInAnswer) {
    recordCheckIn(answer);
    router.dismissTo('/today');
  }

  return (
    <Screen>
      <Eyebrow>Check-in</Eyebrow>
      <Heading>How is your energy today?</Heading>
      <ThemedText themeColor="textSecondary">
        Optional. Stored on this phone only. In this test build it does not change your plan.
      </ThemedText>

      <View accessibilityRole="radiogroup" style={styles.group}>
        {OPTIONS.map((option) => {
          const selected = choice === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              aria-checked={selected}
              onPress={() => setChoice(option.value)}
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

      <PrimaryButton label="Save check-in" disabled={!choice} onPress={() => choice && finish(choice)} />
      <SecondaryButton label="Skip for now" onPress={() => finish('skipped')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  option: {
    minHeight: 56,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  optionLabel: { fontSize: 17, fontWeight: 600 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dotFill: { width: 10, height: 10, borderRadius: 5 },
});
