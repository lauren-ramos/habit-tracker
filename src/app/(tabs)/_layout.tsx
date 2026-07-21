import { Tabs } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { type ThemeColors } from '@/constants/theme';
import { useEvaluateAchievements } from '@/hooks/useAchievements';
import { useSyncProfile } from '@/hooks/useSyncProfile';
import { useSyncReminders } from '@/hooks/useSyncReminders';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

const ICONS: Record<string, string> = {
  index: '📋',
  habits: '⚔️',
  progress: '🔥',
  shop: '🎁',
  profile: '🧙',
};

export default function TabsLayout() {
  useSyncProfile();
  useEvaluateAchievements();
  useSyncReminders();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primaryLight,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Hoje', tabBarIcon: () => <Text style={styles.icon}>{ICONS.index}</Text> }}
      />
      <Tabs.Screen
        name="habits"
        options={{ title: 'Hábitos', tabBarIcon: () => <Text style={styles.icon}>{ICONS.habits}</Text> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progresso', tabBarIcon: () => <Text style={styles.icon}>{ICONS.progress}</Text> }}
      />
      <Tabs.Screen
        name="shop"
        options={{ title: 'Loja', tabBarIcon: () => <Text style={styles.icon}>{ICONS.shop}</Text> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Perfil', tabBarIcon: () => <Text style={styles.icon}>{ICONS.profile}</Text> }}
      />
    </Tabs>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    tabBar: {
      backgroundColor: Colors.backgroundElevated,
      borderTopColor: Colors.border,
      borderTopWidth: 1,
      height: 62,
      paddingBottom: 8,
      paddingTop: 6,
    },
    tabLabel: {
      fontSize: 11,
      fontWeight: '600',
    },
    icon: {
      fontSize: 20,
    },
  });
}
