import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useMemberRedirect } from '@/features/onboarding/gate';
import { getSession, nextSessionId, positionLabel } from '@/features/content/fixtures';
import { formatClock, isFinished } from '@/features/session/machine';
import { completedSessionIds, completionFromRun, type Completion } from '@/features/session/sync';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Loading } from '@/ui/loading';
import { Card, Eyebrow, Heading, Screen, StateBanner } from '@/ui/screen';

/** T05 · Workout recap */
export default function Done() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ready, data, saveRecap, simulateOffline } = useAppState();
  const memberRedirect = useMemberRedirect();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [reportNote, setReportNote] = useState(false);

  if (!ready) return <Loading />;
  if (memberRedirect) return <Redirect href={memberRedirect} />;
  const session = getSession(id);
  if (!session) return <Redirect href="/today" />;

  const run = data.run && data.run.sessionId === session.id ? data.run : null;
  if (run && !isFinished(run)) return <Redirect href={`/session/${session.id}/play`} />;

  const saved: Completion | undefined = data.completions
    .filter((c) => c.sessionId === session.id)
    .sort((a, b) => b.endedAt - a.endedAt)[0];
  const record: Completion | undefined = run ? completionFromRun(run) : saved;
  if (!record) return <Redirect href="/today" />;

  const unsaved = !!run;
  const state = unsaved ? 'local-complete' : record.syncState;
  const completed = record.outcome === 'completed';
  const doneIds = completedSessionIds(data.completions);
  const upcomingId = nextSessionId(completed ? [...doneIds, session.id] : doneIds);
  const upcoming = upcomingId ? getSession(upcomingId) : undefined;

  async function save() {
    setSaving(true);
    await saveRecap();
    setSaving(false);
  }

  return (
    <Screen>
      <Eyebrow>Recap</Eyebrow>
      <Heading>{completed ? 'Session complete' : 'Session stopped early'}</Heading>
      <ThemedText themeColor="textSecondary">
        {positionLabel(session.id)} · {session.title}
      </ThemedText>

      <Card>
        <ThemedText style={styles.stat}>
          {record.setsCompleted} of {record.setsPlanned} sets
        </ThemedText>
        <ThemedText themeColor="textSecondary">Active time {formatClock(record.activeMs)}</ThemedText>
        <ThemedText>
          {completed
            ? 'Every planned set is credited.'
            : record.setsCompleted > 0
              ? 'The sets you logged are credited. This session still counts as not finished, so it stays next in your plan.'
              : 'No sets were logged, so nothing is credited. This session stays next in your plan.'}
        </ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold" themeColor="brass">
          Next step
        </ThemedText>
        <ThemedText>
          {upcoming
            ? completed
              ? `Next time: ${positionLabel(upcoming.id)}, ${upcoming.title}.`
              : `When you are ready, start ${upcoming.title} again from Today.`
            : 'You have completed every session in this programme.'}
        </ThemedText>
      </Card>

      {state === 'local-complete' && (
        <StateBanner>Not saved yet. Save to add this session to your history.</StateBanner>
      )}
      {state === 'syncing' && <StateBanner>Saving…</StateBanner>}
      {state === 'synced' && <StateBanner>Saved and synced.</StateBanner>}
      {state === 'retry' && (
        <StateBanner tone="warning">
          Saved on this phone, but not synced{simulateOffline ? ' because there is no connection' : ''}. Nothing is
          lost. Retrying will not create a duplicate.
        </StateBanner>
      )}

      {state === 'local-complete' && <PrimaryButton label="Save session" onPress={save} busy={saving} />}
      {state === 'syncing' && <PrimaryButton label="Saving…" busy onPress={() => {}} />}
      {state === 'retry' && <PrimaryButton label="Retry save" onPress={save} busy={saving} />}
      {state === 'synced' && <PrimaryButton label="Back to Today" onPress={() => router.dismissTo('/today')} />}
      {state === 'retry' && <SecondaryButton label="Back to Today" onPress={() => router.dismissTo('/today')} />}

      <SecondaryButton label="Report a problem" onPress={() => setReportNote(true)} />
      {reportNote && (
        <StateBanner>Reporting is not available in this test build. Nothing was sent.</StateBanner>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ stat: { fontSize: 28, lineHeight: 36, fontWeight: 700 } });
