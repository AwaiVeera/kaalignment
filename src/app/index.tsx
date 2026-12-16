import { Redirect } from 'expo-router';

import { useAppState } from '@/features/app-state';
import { useMemberRedirect } from '@/features/onboarding/gate';
import { Loading } from '@/ui/loading';

export default function Index() {
  const { ready } = useAppState();
  const redirect = useMemberRedirect();
  if (!ready) return <Loading />;
  return <Redirect href={redirect ?? '/today'} />;
}
