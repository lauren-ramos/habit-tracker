import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryTabs } from '@/components/CategoryTabs';
import { PixelButton } from '@/components/PixelButton';
import { TemplateCard } from '@/components/TemplateCard';
import { Spacing, type ThemeColors } from '@/constants/theme';
import { useCreateHabit } from '@/hooks/useHabits';
import { useTemplates } from '@/hooks/useTemplates';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

const TABS = [
  { key: 'suggested', label: 'Sugerido' },
  { key: 'life', label: 'Vida' },
  { key: 'health', label: 'Saúde' },
  { key: 'sports', label: 'Esportes' },
  { key: 'mind', label: 'Mente' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function GalleryScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { data: templates, isLoading } = useTemplates();
  const createHabit = useCreateHabit();
  const [tab, setTab] = useState<TabKey>('suggested');
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    if (!templates) return [];
    if (tab === 'suggested') return templates;
    return templates.filter((t) => t.category === tab);
  }, [templates, tab]);

  async function handleAdd(template: NonNullable<typeof templates>[number]) {
    await createHabit.mutateAsync({
      title: template.title,
      why: null,
      icon: template.icon,
      category: template.category,
      habit_type: template.habit_type,
      frequency: { type: 'daily' },
      completion_criteria: 'forever',
      completion_target: null,
      daily_checkins: 1,
      difficulty: template.difficulty,
      reminder_time: null,
      color: null,
      tags: [],
    });
    setAddedIds((prev) => new Set(prev).add(template.id));
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.tabsWrap}>
        <CategoryTabs tabs={TABS} selected={tab} onSelect={setTab} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              icon={template.icon}
              title={template.title}
              description={template.description}
              added={addedIds.has(template.id)}
              onAdd={() => handleAdd(template)}
            />
          ))}
        </ScrollView>
      )}

      <View style={styles.footer}>
        <PixelButton label="Criar um novo hábito" onPress={() => router.push('/habit/new')} />
      </View>
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    tabsWrap: {
      paddingHorizontal: Spacing.md,
      paddingTop: Spacing.sm,
    },
    loading: {
      marginTop: Spacing.xl,
    },
    list: {
      padding: Spacing.md,
      gap: Spacing.sm,
      paddingBottom: Spacing.xl,
    },
    footer: {
      padding: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
  });
}
