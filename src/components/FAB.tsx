import { Pressable, StyleSheet, Text } from 'react-native';

import { Radius, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';

export function FAB({ onPress, icon = '+' }: { onPress: () => void; icon?: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.fab, pressed && styles.pressed]}>
      <Text style={styles.icon}>{icon}</Text>
    </Pressable>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    fab: {
      position: 'absolute',
      right: 20,
      bottom: 24,
      width: 56,
      height: 56,
      borderRadius: Radius.lg,
      backgroundColor: Colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    pressed: {
      opacity: 0.85,
    },
    icon: {
      color: '#fff',
      fontSize: 28,
      fontWeight: '700',
      lineHeight: 30,
    },
  });
}
