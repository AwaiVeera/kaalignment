import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import type { InviteResult } from '@/features/invite/redeem';
import { useTheme } from '@/hooks/use-theme';
import { PrimaryButton, SecondaryButton } from '@/ui/buttons';
import { Loading } from '@/ui/loading';
import { Eyebrow, Heading, Screen, StateBanner } from '@/ui/screen';

const MESSAGES: Record<Exclude<InviteResult['status'], 'valid'>, string> = {
  invalid: 'That code was not recognised. Check it and try again.',
  expired: 'That invite has expired. Ask your coach for a new one.',
  used: 'That invite has already been claimed. Ask your coach for a new one.',
};

/** E02 · Masterclass invite */
export default function Join() {
  const { ready, member, claimInvite } = useAppState();
  const router = useRouter();
  const theme = useTheme();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [waitlistNote, setWaitlistNote] = useState(false);

  if (!ready) return <Loading />;
  if (member) return <Redirect href="/today" />;

  async function claim() {
    setBusy(true);
    setProblem(null);
    const result = await claimInvite(code);
    setBusy(false);
    if (result.status === 'valid') router.replace('/today');
    else setProblem(MESSAGES[result.status]);
  }

  return (
    <Screen>
      <Eyebrow>Move · Flow · Breathe</Eyebrow>
      <Heading>KaaLignment</Heading>
      <ThemedText themeColor="textSecondary">
        Enter the invite code from your coach to claim your spot.
      </ThemedText>

      <ThemedText type="smallBold" nativeID="invite-label">
        Invite code
      </ThemedText>
      <TextInput
        accessibilityLabel="Invite code"
        accessibilityLabelledBy="invite-label"
        value={code}
        onChangeText={(text) => {
          setCode(text);
          setProblem(null);
        }}
        onSubmitEditing={() => code.trim() && claim()}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="go"
        placeholder="KAAL-XXXX-X"
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          { color: theme.text, borderColor: problem ? theme.danger : theme.border, backgroundColor: theme.backgroundElement },
        ]}
      />

      {problem && <StateBanner tone="warning">{problem}</StateBanner>}

      <PrimaryButton label="Claim my spot" onPress={claim} busy={busy} disabled={!code.trim()} />
      <SecondaryButton label="Join waitlist" onPress={() => setWaitlistNote(true)} />
      {waitlistNote && (
        <StateBanner>The waitlist is not available in this test build. Nothing was sent.</StateBanner>
      )}

      <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
        Test build with made-up members and placeholder content. Try KAAL-DEMO-1 (works), KAAL-OLD-1
        (expired) or KAAL-USED-1 (already claimed).
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    fontSize: 18,
    letterSpacing: 1,
  },
  note: { marginTop: Spacing.three },
});
