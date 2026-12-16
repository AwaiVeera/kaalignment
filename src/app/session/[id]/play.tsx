import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useMemberRedirect } from '@/features/onboarding/gate';
import { getExercise, getSession } from '@/features/content/fixtures';
import {
  currentExercise,
  elapsedMs,
  formatClock,
  isFinished,
  nextSetKey,
  setsLoggedInSlot,
  swapTargetId,
} from '@/features/session/machine';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Loading } from '@/ui/loading';
import { Card, Eyebrow, Heading, Screen, StateBanner } from '@/ui/screen';

/** T04 · Workout player and timer */
export default function Play() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ready, data, dispatchRun, simulateOffline } = useAppState();
  const memberRedirect = useMemberRedirect();
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const [confirmStop, setConfirmStop] = useState(false);
  const [acknowledgement, setAcknowledgement] = useState<string | null>(null);

  const run = data.run;
  const ticking = run?.phase === 'active';
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [ticking]);

  if (!ready) return <Loading />;
  if (memberRedirect) return <Redirect href={memberRedirect} />;
  const session = getSession(id);
  if (!session || !run || run.sessionId !== session.id) return <Redirect href={`/session/${id}`} />;
  if (isFinished(run)) return <Redirect href={`/session/${session.id}/done`} />;

  const exercise = currentExercise(run);
  const loggedHere = setsLoggedInSlot(run, run.slot);
  const paused = run.phase === 'paused';
  const swapTo = loggedHere === 0 ? swapTargetId(run) : undefined;
  const clock = formatClock(elapsedMs(run, now));
  const setKey = nextSetKey(run);

  function logSet() {
    // Acknowledge on screen first; the state change and its save follow.
    setAcknowledgement(`Set ${loggedHere + 1} of ${exercise.sets} logged for ${exercise.name}.`);
    dispatchRun({ type: 'logSet', key: setKey, now: Date.now() });
  }

  return (
    <Screen>
      <Eyebrow>
        Exercise {run.slot + 1} of {session.exerciseIds.length}
      </Eyebrow>
      <Heading>{exercise.name}</Heading>
      <ThemedText themeColor="textSecondary">
        Set {Math.min(loggedHere + 1, exercise.sets)} of {exercise.sets} · {exercise.repsLabel}
        {exercise.equipment === 'mudgar' ? ' · Mudgar' : ' · No equipment'}
      </ThemedText>

      <Card>
        <ThemedText type="smallBold" themeColor="brass">
          Coach cue
        </ThemedText>
        <ThemedText style={styles.cue}>{exercise.cue}</ThemedText>
        <ThemedText themeColor="textSecondary">{exercise.caption}</ThemedText>
      </Card>

      <View style={styles.timerRow}>
        <ThemedText
          style={styles.timer}
          accessibilityLabel={`Session time ${clock}${paused ? ', paused' : ''}`}>
          {clock}
        </ThemedText>
        <ThemedText themeColor="textSecondary">{paused ? 'Paused' : 'Session time'}</ThemedText>
      </View>

      {paused && <StateBanner>Paused. Your sets and time are kept on this phone.</StateBanner>}
      {!paused && acknowledgement && <StateBanner>{acknowledgement}</StateBanner>}
      {simulateOffline && <StateBanner>No connection (simulated). You can keep training; nothing is lost.</StateBanner>}

      {paused ? (
        <PrimaryButton label="Resume" onPress={() => dispatchRun({ type: 'resume', now: Date.now() })} />
      ) : (
        <PrimaryButton label="Mark set complete" onPress={logSet} />
      )}

      <View style={styles.controls}>
        {!paused && (
          <View style={styles.control}>
            <SecondaryButton label="Pause" onPress={() => dispatchRun({ type: 'pause', now: Date.now() })} />
          </View>
        )}
        {swapTo && (
          <View style={styles.control}>
            <SecondaryButton
              label={getExercise(swapTo).equipment === 'none' ? 'Swap to no-equipment' : 'Swap to mudgar version'}
              accessibilityHint={`Changes this exercise to ${getExercise(swapTo).name}`}
              onPress={() => {
                setAcknowledgement(`Swapped to ${getExercise(swapTo).name}.`);
                dispatchRun({ type: 'swap', now: Date.now() });
              }}
            />
          </View>
        )}
      </View>

      {confirmStop ? (
        <Card>
          <ThemedText style={styles.confirmTitle}>Stop this session?</ThemedText>
          <ThemedText themeColor="textSecondary">
            The {run.sets.length} set{run.sets.length === 1 ? '' : 's'} you logged will be kept and shown in your recap.
          </ThemedText>
          <SecondaryButton
            label="Stop and see recap"
            tone="danger"
            onPress={() => {
              dispatchRun({ type: 'stop', now: Date.now() });
              router.replace(`/session/${session.id}/done`);
            }}
          />
          <SecondaryButton label="Keep going" onPress={() => setConfirmStop(false)} />
        </Card>
      ) : (
        <SecondaryButton label="Stop session" tone="danger" onPress={() => setConfirmStop(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cue: { fontSize: 22, lineHeight: 30, fontWeight: 700 },
  timerRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.three },
  timer: { fontSize: 44, lineHeight: 52, fontWeight: 700, fontVariant: ['tabular-nums'] },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  control: { flexGrow: 1, flexBasis: 150 },
  confirmTitle: { fontSize: 20, lineHeight: 26, fontWeight: 700 },
});
