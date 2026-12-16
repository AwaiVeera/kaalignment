import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useSetupRedirect } from '@/features/onboarding/gate';
import { DEFAULT_MINUTES, type Minutes } from '@/features/onboarding/setup';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { ChoiceGroup } from '@/ui/choice';
import { Loading } from '@/ui/loading';
import { Eyebrow, Heading, Screen } from '@/ui/screen';

const TIMES: { value: Minutes; label: string }[] = [
  { value: 10, label: 'About 10 minutes' },
  { value: 15, label: 'About 15 minutes' },
  { value: 20, label: 'About 20 minutes' },
];

/** E06 · Equipment and availability */
export default function EquipmentStep() {
  const { ready, data, saveSetup } = useAppState();
  const redirect = useSetupRedirect('equipment');
  const router = useRouter();
  const [minutes, setMinutes] = useState<Minutes>(data.setup.minutes ?? DEFAULT_MINUTES);

  if (!ready) return <Loading />;
  if (redirect) return <Redirect href={redirect} />;

  function next(hasMudgar: boolean) {
    saveSetup({ hasMudgar, minutes });
    router.push('/setup/access');
  }

  return (
    <Screen>
      <Eyebrow>Step 3 of 4</Eyebrow>
      <Heading>Your club and your time</Heading>
      <ChoiceGroup label="Time I usually have for a session" options={TIMES} value={minutes} onChange={setMinutes} />
      <ThemedText type="small" themeColor="textSecondary">
        Sessions in this version run 8 to 16 minutes whatever you choose here.
      </ThemedText>
      <ThemedText>
        Do you have a mudgar (club) to train with? If not, every club exercise has a no-equipment version, and you can
        change this choice inside any session.
      </ThemedText>
      <PrimaryButton
        label={data.setup.hasMudgar === false ? 'I have a mudgar now' : 'Build my plan'}
        accessibilityHint="Continues with club exercises"
        onPress={() => next(true)}
      />
      <SecondaryButton label="Train without equipment" onPress={() => next(false)} />
      <SecondaryButton label="Back" onPress={() => router.dismissTo('/setup/goals')} />
    </Screen>
  );
}
