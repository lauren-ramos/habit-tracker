import { StyleSheet, View, type ViewProps } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';

export function PixelCard({ style, ...props }: ViewProps) {
  const styles = useThemedStyles(createStyles);
  return <View {...props} style={[styles.card, style]} />;
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      backgroundColor: Colors.card,
      borderRadius: Radius.md,
      borderWidth: 2,
      borderColor: Colors.cardBorder,
      padding: Spacing.md,
    },
  });
}
