import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { getSession, nextSessionId, programme, sessionNeedsEquipment } from '@/features/content/fixtures';
import { completedSessionIds } from '@/features/session/sync';
import { SecondaryButton } from '@/ui/buttons';
import { Card, Eyebrow, Heading, Screen } from '@/ui/screen';

/** T01 · Train tab (minimal: the programme's sessions) */
export default function Train() {
  const { data } = useAppState();
  const router = useRouter();
  const done = completedSessionIds(data.completions);
  const nextId = nextSessionId(done);

  return (
    <Screen>
      <Eyebrow>Train</Eyebrow>
      <Heading>{programme.title}</Heading>
      <ThemedText themeColor="textSecondary">
        Placeholder sessions for testing the app. Not coach-approved content.
      </ThemedText>
      {programme.sessionIds.map((id) => {
        const session = getSession(id)!;
        const status = done.includes(id) ? 'Completed' : id === nextId ? 'Next' : 'Later';
        return (
          <Card key={id}>
            <ThemedText type="smallBold" themeColor="brass">
              {status}
            </ThemedText>
            <ThemedText style={styles.title}>{session.title}</ThemedText>
            <ThemedText themeColor="textSecondary">
              About {session.minutes} minutes · {sessionNeedsEquipment(session) ? 'Mudgar, or no-equipment option' : 'No equipment'}
            </ThemedText>
            <SecondaryButton
              label={done.includes(id) ? 'Open again' : 'Open session'}
              accessibilityLabel={`${done.includes(id) ? 'Open again' : 'Open session'}: ${session.title}`}
              onPress={() => router.push(`/session/${id}`)}
            />
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({ title: { fontSize: 20, lineHeight: 26, fontWeight: 700 } });
