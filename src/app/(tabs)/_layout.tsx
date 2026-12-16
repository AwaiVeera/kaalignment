import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { useAppState } from '@/features/app-state';
import { useMemberRedirect } from '@/features/onboarding/gate';
import { useTheme } from '@/hooks/use-theme';
import { Loading } from '@/ui/loading';

/** Only tabs that do something are shown: Today and Train. */
export default function TabsLayout() {
  const { ready } = useAppState();
  const redirect = useMemberRedirect();
  const theme = useTheme();
  if (!ready) return <Loading />;
  if (redirect) return <Redirect href={redirect} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.text,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarActiveBackgroundColor: theme.backgroundSelected,
        tabBarStyle: { backgroundColor: theme.backgroundElement, borderTopColor: theme.backgroundSelected, height: 64 },
        tabBarLabelStyle: { fontSize: 16, fontWeight: 700 },
        tabBarIconStyle: { display: 'none' },
        tabBarLabelPosition: 'beside-icon',
      }}>
      <Tabs.Screen name="today" options={{ title: 'Today' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
    </Tabs>
  );
}
