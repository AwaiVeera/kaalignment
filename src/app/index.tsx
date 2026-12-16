import { Redirect } from 'expo-router';

import { useAppState } from '@/features/app-state';
import { Loading } from '@/ui/loading';

export default function Index() {
  const { ready, member } = useAppState();
  if (!ready) return <Loading />;
  return <Redirect href={member ? '/today' : '/join'} />;
}
