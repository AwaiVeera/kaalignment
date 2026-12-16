import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import {
  CONTENT_STATUS,
  getSession,
  nextSessionId,
  programme,
  sessionNeedsEquipment,
} from '@/features/content/fixtures';
import { completedSessionIds } from '@/features/session/sync';
import { SecondaryButton } from '@/ui/buttons';
import { Card, Eyebrow, Heading, Screen } from '@/ui/screen';

/** T01 · Train tab: the programme, week by week */
export default function Train() {
  const { data } = useAppState();
  const router = useRouter();
  const done = completedSessionIds(data.completions);
  const nextId = nextSessionId(done);
  const noClub = data.setup.hasMudgar === false;

  return (
    <Screen>
      <Eyebrow>Train</Eyebrow>
      <Heading>{programme.title}</Heading>
      <ThemedText themeColor="textSecondary">
        4 weeks, 3 sessions a week. Programme status: {CONTENT_STATUS}.
      </ThemedText>
      {programme.weeks.map((week) => (
        <View key={week.number} style={styles.week}>
          <ThemedText accessibilityRole="header" style={styles.weekTitle}>
            Week {week.number}
          </ThemedText>
          <ThemedText themeColor="textSecondary">{week.theme}</ThemedText>
          {week.sessionIds.map((id, index) => {
            const session = getSession(id)!;
            const isDone = done.includes(id);
            const status = isDone ? 'Completed' : id === nextId ? 'Next' : 'Later';
            return (
              <Card key={id}>
                <ThemedText type="smallBold" themeColor="brass">
                  Session {index + 1} · {status}
                </ThemedText>
                <ThemedText style={styles.title}>{session.title}</ThemedText>
                <ThemedText themeColor="textSecondary">
                  About {session.minutes} minutes ·{' '}
                  {!sessionNeedsEquipment(session)
                    ? 'No equipment'
                    : noClub
                      ? 'No-equipment version'
                      : 'Mudgar, or no-equipment option'}
                </ThemedText>
                <SecondaryButton
                  label={isDone ? 'Open again' : 'Open session'}
                  accessibilityLabel={`${isDone ? 'Open again' : 'Open session'}: week ${week.number}, ${session.title}`}
                  onPress={() => router.push(`/session/${id}`)}
                />
              </Card>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  week: { gap: Spacing.two, marginTop: Spacing.three },
  weekTitle: { fontSize: 24, lineHeight: 30, fontWeight: 700 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: 700 },
});
