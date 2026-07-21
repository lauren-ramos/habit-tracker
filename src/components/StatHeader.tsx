import { StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';

type Props = {
  level: number;
  hp: number;
  maxHp: number;
  gems: number;
};

export function StatHeader({ level, hp, maxHp, gems }: Props) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.row}>
      <Pill styles={styles} icon="👑" text={`Lv.${level}`} />
      <Pill styles={styles} icon="❤️" text={`${hp}/${maxHp}`} />
      <Pill styles={styles} icon="💎" text={`${gems}`} />
    </View>
  );
}

function Pill({ styles, icon, text }: { styles: ReturnType<typeof createStyles>; icon: string; text: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    pill: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.xs,
      backgroundColor: Colors.backgroundElevated,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: Colors.border,
      paddingVertical: Spacing.sm,
    },
    icon: {
      fontSize: 16,
    },
    text: {
      color: Colors.text,
      fontWeight: '700',
      fontSize: 15,
    },
  });
}
