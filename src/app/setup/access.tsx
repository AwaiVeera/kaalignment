import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useSetupRedirect } from '@/features/onboarding/gate';
import { PILOT_NOTICE, PILOT_NOTICE_VERSION } from '@/features/onboarding/setup';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { ChoiceGroup } from '@/ui/choice';
import { Loading } from '@/ui/loading';
import { Card, Eyebrow, Heading, Screen, StateBanner } from '@/ui/screen';

const AGE = [
  { value: true, label: 'I am 18 or over' },
  { value: false, label: 'I am under 18' },
];

/** E07 · Adult eligibility and pilot notices */
export default function Access() {
  const { ready, data, saveSetup, signOut } = useAppState();
  const redirect = useSetupRedirect('access');
  const router = useRouter();
  const [adult, setAdult] = useState<boolean | undefined>(data.setup.adult);
  const [showNotice, setShowNotice] = useState(true);

  if (!ready) return <Loading />;
  if (redirect) return <Redirect href={redirect} />;

  async function leave() {
    await signOut();
    router.replace('/join');
  }

  if (data.setup.adult === false) {
    return (
      <Screen>
        <Eyebrow>Not available</Eyebrow>
        <Heading>This pilot is for adults only</Heading>
        <ThemedText>
          You told us you are under 18, so you cannot use this test version. Nothing you entered has left this phone.
        </ThemedText>
        <PrimaryButton label="Sign out and clear this phone" onPress={leave} />
        <SecondaryButton
          label="I chose the wrong answer"
          onPress={() => {
            saveSetup({ adult: undefined });
            setAdult(undefined);
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Eyebrow>Step 4 of 4</Eyebrow>
      <Heading>Before you start</Heading>
      <ChoiceGroup label="Your age" options={AGE} value={adult} onChange={setAdult} />

      {showNotice && (
        <Card>
          <ThemedText type="smallBold" themeColor="brass">
            Pilot notice · version {PILOT_NOTICE_VERSION} (draft wording, not yet reviewed)
          </ThemedText>
          {PILOT_NOTICE.map((line) => (
            <ThemedText key={line}>• {line}</ThemedText>
          ))}
        </Card>
      )}

      {adult === false && (
        <StateBanner tone="warning">This pilot is for adults only. Continuing will close setup.</StateBanner>
      )}

      <PrimaryButton
        label={adult === false ? 'Continue' : 'Continue to my plan'}
        disabled={adult === undefined}
        accessibilityHint={adult ? 'Confirms you are 18 or over and accept the pilot notice' : undefined}
        onPress={() => {
          if (adult) {
            saveSetup({ adult: true, noticeVersion: PILOT_NOTICE_VERSION, completedAt: Date.now() });
            router.replace('/today');
          } else {
            saveSetup({ adult: false });
          }
        }}
      />
      <SecondaryButton
        label={showNotice ? 'Hide privacy notice' : 'Read privacy notice'}
        aria-expanded={showNotice}
        onPress={() => setShowNotice((v) => !v)}
      />
      <SecondaryButton label="I do not agree — sign out" tone="danger" onPress={leave} />
      <SecondaryButton label="Back" onPress={() => router.dismissTo('/setup/equipment')} />
    </Screen>
  );
}
