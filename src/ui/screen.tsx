import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Screen({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <ThemedText accessibilityRole="header" style={styles.heading}>
      {children}
    </ThemedText>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <ThemedText themeColor="brass" style={styles.eyebrow}>
      {children}
    </ThemedText>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>{children}</View>;
}

type BannerTone = 'info' | 'warning';

/** Status message that is announced to screen readers when it appears or changes. */
export function StateBanner({ tone = 'info', children }: { tone?: BannerTone; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          backgroundColor: theme.backgroundElement,
          borderLeftColor: tone === 'warning' ? theme.danger : theme.brass,
        },
      ]}>
      <ThemedText type="small">{children}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, padding: Spacing.four, paddingBottom: Spacing.six },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: Spacing.three },
  heading: { fontSize: 30, lineHeight: 38, fontWeight: 700 },
  eyebrow: { fontSize: 13, lineHeight: 18, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase' },
  card: { borderRadius: 18, padding: Spacing.four, gap: Spacing.two },
  banner: { borderRadius: 10, borderLeftWidth: 4, padding: Spacing.three },
});
