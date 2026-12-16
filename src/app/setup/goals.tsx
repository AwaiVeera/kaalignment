import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useSetupRedirect } from '@/features/onboarding/gate';
import {
  DEFAULT_EXPERIENCE,
  EXPERIENCE_LABELS,
  GOAL_LABELS,
  type Experience,
  type Goal,
} from '@/features/onboarding/setup';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { ChoiceGroup } from '@/ui/choice';
import { Loading } from '@/ui/loading';
import { Eyebrow, Heading, Screen } from '@/ui/screen';

const GOALS = (Object.keys(GOAL_LABELS) as Goal[]).map((value) => ({ value, label: GOAL_LABELS[value] }));
const LEVELS = (Object.keys(EXPERIENCE_LABELS) as Experience[]).map((value) => ({
  value,
  label: EXPERIENCE_LABELS[value],
}));

/** E05 · Goal and experience */
export default function Goals() {
  const { ready, data, saveSetup } = useAppState();
  const redirect = useSetupRedirect('goals');
  const router = useRouter();
  const [goal, setGoal] = useState<Goal | undefined>(data.setup.goal);
  const [experience, setExperience] = useState<Experience>(data.setup.experience ?? DEFAULT_EXPERIENCE);

  if (!ready) return <Loading />;
  if (redirect) return <Redirect href={redirect} />;

  return (
    <Screen>
      <Eyebrow>Step 2 of 4</Eyebrow>
      <Heading>What brings you here?</Heading>
      <ChoiceGroup label="My main goal" options={GOALS} value={goal} onChange={setGoal} />
      <ChoiceGroup label="My experience" options={LEVELS} value={experience} onChange={setExperience} />
      <ThemedText type="small" themeColor="textSecondary">
        Everyone starts with the same Foundations programme in this version. Your answers are for your coach’s planning
        later and stay on this phone for now.
      </ThemedText>
      <PrimaryButton
        label="Continue"
        disabled={!goal}
        onPress={() => {
          saveSetup({ goal, experience });
          router.push('/setup/equipment');
        }}
      />
      <SecondaryButton label="Back" onPress={() => router.dismissTo('/setup/welcome')} />
    </Screen>
  );
}
