import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useMemberRedirect } from '@/features/onboarding/gate';
import {
  exerciseIdsFor,
  getExercise,
  getSession,
  positionLabel,
  sessionNeedsEquipment,
} from '@/features/content/fixtures';
import { isFinished } from '@/features/session/machine';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Loading } from '@/ui/loading';
import { Card, Eyebrow, Heading, Screen, StateBanner } from '@/ui/screen';

/** T03 · Session preparation */
export default function SessionPrep() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ready, data, beginSession } = useAppState();
  const memberRedirect = useMemberRedirect();
  const router = useRouter();
  const [showAlternatives, setShowAlternatives] = useState(false);

  if (!ready) return <Loading />;
  if (memberRedirect) return <Redirect href={memberRedirect} />;

  const session = getSession(id);
  if (!session) {
    return (
      <Screen>
        <Heading>Session not found</Heading>
        <ThemedText themeColor="textSecondary">This session is not part of your programme.</ThemedText>
        <PrimaryButton label="Back to Today" onPress={() => router.dismissTo('/today')} />
      </Screen>
    );
  }

  const run = data.run;
  const otherRun = run && run.sessionId !== session.id ? run : null;
  const sameRunActive = run && run.sessionId === session.id && !isFinished(run);
  const sameRunFinished = run && run.sessionId === session.id && isFinished(run);
  const needsEquipment = sessionNeedsEquipment(session);
  const noClub = data.setup.hasMudgar === false;
  const exercises = exerciseIdsFor(session, noClub).map(getExercise);

  function start() {
    beginSession(session!.id);
    router.replace(`/session/${session!.id}/play`);
  }

  return (
    <Screen>
      <Eyebrow>Get ready</Eyebrow>
      <Heading>{session.title}</Heading>
      <ThemedText themeColor="textSecondary">
        {positionLabel(session.id)} · About {session.minutes} minutes
      </ThemedText>

      <Card>
        <ThemedText type="smallBold" themeColor="brass">
          Space
        </ThemedText>
        <ThemedText>{session.space}</ThemedText>
        <ThemedText type="smallBold" themeColor="brass" style={styles.gap}>
          Equipment
        </ThemedText>
        <ThemedText>
          {!needsEquipment
            ? 'None.'
            : noClub
              ? 'None needed. You chose to train without a club, so club exercises start on their no-equipment version. You can switch any of them to the club during the session.'
              : 'One mudgar (club). No club? Every club exercise has a no-equipment option you can switch to during the session.'}
        </ThemedText>
        <ThemedText type="smallBold" themeColor="brass" style={styles.gap}>
          Captions
        </ThemedText>
        <ThemedText>Every exercise has a written cue and description. This test build has no video or audio.</ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold" themeColor="brass">
          In this session
        </ThemedText>
        {exercises.map((exercise, index) => (
          <View key={`${exercise.id}-${index}`} style={styles.row}>
            <ThemedText>
              {index + 1}. {exercise.name} · {exercise.sets} × {exercise.repsLabel}
            </ThemedText>
            {showAlternatives && (
              <ThemedText type="small" themeColor="textSecondary">
                {exercise.alternativeId
                  ? `No-equipment option: ${getExercise(exercise.alternativeId).name}. ${getExercise(exercise.alternativeId).cue}`
                  : session.exerciseIds[index] !== exercise.id
                    ? `Club version: ${getExercise(session.exerciseIds[index]).name}.`
                    : 'Needs no equipment.'}
              </ThemedText>
            )}
          </View>
        ))}
      </Card>

      {otherRun ? (
        <>
          <StateBanner tone="warning">
            You have another session {isFinished(otherRun) ? 'waiting to be saved' : 'in progress'}:{' '}
            {getSession(otherRun.sessionId)?.title}. Finish that first.
          </StateBanner>
          <PrimaryButton
            label={isFinished(otherRun) ? 'Go to its recap' : 'Resume that session'}
            onPress={() =>
              router.replace(`/session/${otherRun.sessionId}/${isFinished(otherRun) ? 'done' : 'play'}`)
            }
          />
        </>
      ) : sameRunFinished ? (
        <PrimaryButton label="Go to recap" onPress={() => router.replace(`/session/${session.id}/done`)} />
      ) : (
        <PrimaryButton label={sameRunActive ? 'Resume workout' : 'Start workout'} onPress={start} />
      )}
      <SecondaryButton
        label={showAlternatives ? 'Hide alternatives' : 'See alternatives'}
        aria-expanded={showAlternatives}
        onPress={() => setShowAlternatives((value) => !value)}
      />
      <SecondaryButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.dismissTo('/today'))} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: Spacing.two },
  row: { gap: Spacing.half, paddingVertical: Spacing.one },
});
