import { Stack } from 'expo-router';

import { useThemeColors } from '@/hooks/useTheme';

export default function AuthLayout() {
  const Colors = useThemeColors();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
