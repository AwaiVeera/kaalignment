import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useSetupRedirect } from '@/features/onboarding/gate';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Loading } from '@/ui/loading';
import { Card, Eyebrow, Heading, Screen } from '@/ui/screen';

/** E04 · Why KaaLignment */
export default function Welcome() {
  const { ready, member, saveSetup } = useAppState();
  const redirect = useSetupRedirect('welcome');
  const router = useRouter();
  const [showData, setShowData] = useState(false);

  if (!ready) return <Loading />;
  if (redirect) return <Redirect href={redirect} />;

  return (
    <Screen>
      <Eyebrow>Step 1 of 4</Eyebrow>
      <Heading>Welcome, {member?.displayName}</Heading>
      <ThemedText>
        Move, flow, breathe. KaaLignment guides you through short mudgar sessions, one clear step at a time, so you can
        keep practising after class.
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        Three quick questions set up your plan. You can train with or without a club.
      </ThemedText>

      <PrimaryButton
        label="Set my goal"
        onPress={() => {
          saveSetup({ welcomed: true });
          router.push('/setup/goals');
        }}
      />
      <SecondaryButton
        label={showData ? 'Hide what we collect' : 'Learn what we collect'}
        aria-expanded={showData}
        onPress={() => setShowData((v) => !v)}
      />
      {showData && (
        <Card>
          <ThemedText type="smallBold" themeColor="brass">
            In this test version
          </ThemedText>
          <ThemedText>• Your setup answers, optional check-ins and session history.</ThemedText>
          <ThemedText>• They are kept on this phone only. Nothing is sent to a server.</ThemedText>
          <ThemedText>• No camera, microphone, location, contacts or health-app data is used.</ThemedText>
          <ThemedText>• “Sign out and clear this phone” removes all of it.</ThemedText>
        </Card>
      )}
    </Screen>
  );
}
