import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import {
  CONTENT_STATUS,
  getSession,
  nextSessionId,
  positionLabel,
  sessionNeedsEquipment,
  whyNext,
} from '@/features/content/fixtures';
import { isFinished } from '@/features/session/machine';
import { localDay } from '@/features/session/store';
import { completedSessionIds, hasUnsynced } from '@/features/session/sync';
import { useTheme } from '@/hooks/use-theme';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Card, Eyebrow, Heading, Screen, StateBanner } from '@/ui/screen';

const CHECK_IN_LABELS = {
  low: 'Low energy',
  steady: 'Steady',
  high: 'High energy',
  'prefer-not-to-say': 'Prefer not to say',
  skipped: 'Skipped',
} as const;

/** D01 · Today dashboard */
export default function Today() {
  const { member, data, saveRecap, simulateOffline, setSimulateOffline, signOut } = useAppState();
  const router = useRouter();
  const theme = useTheme();
  const [retrying, setRetrying] = useState(false);
  const [today] = useState(() => localDay(Date.now()));

  const run = data.run;
  const inProgress = run && !isFinished(run) ? run : null;
  const unsavedFinished = run && isFinished(run) ? run : null;
  const doneIds = completedSessionIds(data.completions);
  const nextId = nextSessionId(doneIds);
  const noClub = data.setup.hasMudgar === false;
  const next = nextId ? getSession(nextId) : undefined;
  const todaysCheckIn = data.checkIn?.day === today ? data.checkIn : null;
  const pendingSync = hasUnsynced(data.completions);

  async function retry() {
    setRetrying(true);
    await saveRecap();
    setRetrying(false);
  }

  return (
    <Screen>
      <Eyebrow>Today</Eyebrow>
      <Heading>Hello, {member?.displayName}</Heading>

      {simulateOffline && <StateBanner>No connection (simulated). Your plan below is stored on this phone.</StateBanner>}

      {pendingSync && (
        <>
          <StateBanner tone="warning">
            A finished session is saved on this phone but has not synced yet.
          </StateBanner>
          <SecondaryButton label="Retry sync" onPress={retry} busy={retrying} />
        </>
      )}

      {inProgress ? (
        <Card>
          <ThemedText type="smallBold" themeColor="brass">
            In progress
          </ThemedText>
          <ThemedText style={styles.cardTitle}>{getSession(inProgress.sessionId)?.title}</ThemedText>
          <ThemedText themeColor="textSecondary">
            {inProgress.sets.length} set{inProgress.sets.length === 1 ? '' : 's'} logged. Your place and timer were kept.
          </ThemedText>
          <PrimaryButton
            label="Resume session"
            onPress={() => router.push(`/session/${inProgress.sessionId}/play`)}
          />
        </Card>
      ) : unsavedFinished ? (
        <Card>
          <ThemedText type="smallBold" themeColor="brass">
            Not saved yet
          </ThemedText>
          <ThemedText style={styles.cardTitle}>{getSession(unsavedFinished.sessionId)?.title}</ThemedText>
          <ThemedText themeColor="textSecondary">You finished this session but have not saved it.</ThemedText>
          <PrimaryButton
            label="Go to recap"
            onPress={() => router.push(`/session/${unsavedFinished.sessionId}/done`)}
          />
        </Card>
      ) : next ? (
        <Card>
          <ThemedText type="smallBold" themeColor="brass">
            Next session · {positionLabel(next.id)}
          </ThemedText>
          <ThemedText style={styles.cardTitle}>{next.title}</ThemedText>
          <ThemedText themeColor="textSecondary">
            About {next.minutes} minutes · {!sessionNeedsEquipment(next) ? 'No equipment' : noClub ? 'No-equipment version' : 'Mudgar, or no-equipment option'}
          </ThemedText>
          <ThemedText>Why this one: {whyNext(next.id, doneIds)}</ThemedText>
          <PrimaryButton label="Start today’s session" onPress={() => router.push(`/session/${next.id}`)} />
        </Card>
      ) : (
        <Card>
          <ThemedText style={styles.cardTitle}>No session planned</ThemedText>
          <ThemedText themeColor="textSecondary">
            You have completed every session in this programme. You can repeat any of them from Train.
          </ThemedText>
          <PrimaryButton label="Open Train" onPress={() => router.push('/train')} />
        </Card>
      )}

      {todaysCheckIn ? (
        <ThemedText themeColor="textSecondary">
          Today’s check-in: {CHECK_IN_LABELS[todaysCheckIn.answer]}.
        </ThemedText>
      ) : null}
      <SecondaryButton
        label={todaysCheckIn ? 'Change check-in' : 'Check in'}
        onPress={() => router.push('/check-in')}
      />

      <View style={[styles.footer, { borderTopColor: theme.backgroundSelected }]}>
        <ThemedText type="small" themeColor="textSecondary">
          Test build with made-up members. Programme status: {CONTENT_STATUS}.
        </ThemedText>
        <View style={styles.switchRow}>
          <ThemedText type="small" nativeID="offline-label" style={styles.switchLabel}>
            Simulate no connection
          </ThemedText>
          <Switch
            accessibilityLabel="Simulate no connection"
            accessibilityLabelledBy="offline-label"
            value={simulateOffline}
            onValueChange={setSimulateOffline}
          />
        </View>
        <SecondaryButton
          label="Sign out and clear this phone"
          tone="danger"
          onPress={async () => {
            await signOut();
            router.replace('/join');
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTitle: { fontSize: 22, lineHeight: 28, fontWeight: 700 },
  footer: { marginTop: Spacing.five, paddingTop: Spacing.four, borderTopWidth: 1, gap: Spacing.three },
  switchRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: Spacing.three },
  switchLabel: { flex: 1 },
});
