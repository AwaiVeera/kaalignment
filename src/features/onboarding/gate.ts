import type { Href } from 'expo-router';

import { useAppState } from '@/features/app-state';

import { canOpenStep, setupPath, setupStatus, type SetupStep } from './setup';

/** For member-only screens: where to send someone who should not be here yet, or null. */
export function useMemberRedirect(): Href | null {
  const { member, data } = useAppState();
  if (!member) return '/join' as Href;
  const status = setupStatus(data.setup);
  return status === 'done' ? null : (setupPath(status) as Href);
}

/** For setup screens: null when this step may be shown. */
export function useSetupRedirect(step: SetupStep): Href | null {
  const { member, data } = useAppState();
  if (!member) return '/join' as Href;
  if (canOpenStep(data.setup, step)) return null;
  return setupPath(setupStatus(data.setup)) as Href;
}
