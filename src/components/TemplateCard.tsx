import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';

type Props = {
  icon: string;
  title: string;
  description?: string | null;
  added?: boolean;
  onAdd: () => void;
};

export function TemplateCard({ icon, title, description, added, onAdd }: Props) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.row}>
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {description ? (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        ) : null}
      </View>
      <Pressable onPress={onAdd} hitSlop={10} disabled={added} style={[styles.addButton, added && styles.addedButton]}>
        <Text style={styles.addIcon}>{added ? '✓' : '+'}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      backgroundColor: Colors.card,
      borderRadius: Radius.md,
      borderWidth: 2,
      borderColor: Colors.cardBorder,
      padding: Spacing.md,
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: Radius.pill,
      backgroundColor: Colors.backgroundElevated,
      alignItems: 'center',
      justifyContent: 'center',
    },
    icon: {
      fontSize: 22,
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: Colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    description: {
      color: Colors.textMuted,
      fontSize: 12,
    },
    addButton: {
      width: 32,
      height: 32,
      borderRadius: Radius.sm,
      backgroundColor: Colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addedButton: {
      backgroundColor: Colors.success,
    },
    addIcon: {
      color: '#fff',
      fontSize: 20,
      fontWeight: '700',
      lineHeight: 22,
    },
  });
}
