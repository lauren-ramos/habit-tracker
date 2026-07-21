import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';

type Tab<T extends string> = { key: T; label: string };

type Props<T extends string> = {
  tabs: readonly Tab<T>[];
  selected: T;
  onSelect: (key: T) => void;
};

export function CategoryTabs<T extends string>({ tabs, selected, onSelect }: Props<T>) {
  const styles = useThemedStyles(createStyles);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {tabs.map((tab) => {
        const active = tab.key === selected;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelect(tab.key)}
            style={[styles.tab, active && styles.tabActive]}>
            <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      gap: Spacing.sm,
      paddingVertical: Spacing.xs,
    },
    tab: {
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.pill,
      backgroundColor: Colors.backgroundElevated,
    },
    tabActive: {
      backgroundColor: Colors.primary,
    },
    label: {
      color: Colors.textSecondary,
      fontWeight: '600',
      fontSize: 13,
    },
    labelActive: {
      color: '#fff',
    },
  });
}
