import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { FAB } from '@/components/FAB';
import { PixelButton } from '@/components/PixelButton';
import { PixelCard } from '@/components/PixelCard';
import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';
import { useCreateReward, useRedeemReward, useRewards } from '@/hooks/useRewards';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

export default function ShopScreen() {
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { data: profile } = useProfile();
  const { data: rewards, isLoading } = useRewards();
  const createReward = useCreateReward();
  const redeemReward = useRedeemReward();

  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [cost, setCost] = useState('10');
  const [icon, setIcon] = useState('🎁');

  async function handleCreate() {
    if (!title.trim()) return;
    await createReward.mutateAsync({ title: title.trim(), icon, cost_gems: Math.max(1, Number(cost) || 1) });
    setTitle('');
    setCost('10');
    setIcon('🎁');
    setCreating(false);
  }

  async function handleRedeem(reward: NonNullable<typeof rewards>[number]) {
    try {
      await redeemReward.mutateAsync(reward);
      Alert.alert('Resgatado!', `Você trocou ${reward.cost_gems} 💎 por "${reward.title}".`);
    } catch (e) {
      Alert.alert('Ops', e instanceof Error ? e.message : 'Não foi possível resgatar.');
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Loja</Text>
        <View style={styles.gemsPill}>
          <Text style={styles.gemsText}>💎 {profile?.gems ?? 0}</Text>
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {creating && (
            <PixelCard style={styles.createCard}>
              <Text style={styles.label}>Ícone</Text>
              <TextInput style={styles.iconInput} value={icon} onChangeText={(t) => setIcon(t.slice(-2) || '🎁')} />
              <Text style={styles.label}>Recompensa</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 1h de jogo"
                placeholderTextColor={Colors.textMuted}
                value={title}
                onChangeText={setTitle}
              />
              <Text style={styles.label}>Custo em gemas</Text>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={cost}
                onChangeText={setCost}
              />
              <View style={styles.createActions}>
                <PixelButton label="Cancelar" variant="ghost" onPress={() => setCreating(false)} />
                <PixelButton label="Salvar" onPress={handleCreate} disabled={!title.trim()} />
              </View>
            </PixelCard>
          )}

          {!rewards || rewards.length === 0 ? (
            <EmptyState
              icon="🎁"
              title="Nenhuma recompensa ainda"
              subtitle="Crie recompensas para trocar pelas gemas que você ganhar completando hábitos"
            />
          ) : (
            rewards.map((reward) => (
              <PixelCard key={reward.id} style={styles.rewardRow}>
                <Text style={styles.rewardIcon}>{reward.icon}</Text>
                <View style={styles.rewardTexts}>
                  <Text style={styles.rewardTitle}>{reward.title}</Text>
                  <Text style={styles.rewardCost}>💎 {reward.cost_gems}</Text>
                </View>
                <PixelButton
                  label="Resgatar"
                  variant="secondary"
                  disabled={(profile?.gems ?? 0) < reward.cost_gems}
                  onPress={() => handleRedeem(reward)}
                />
              </PixelCard>
            ))
          )}
        </ScrollView>
      )}

      <FAB onPress={() => setCreating(true)} />
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    title: {
      color: Colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
    gemsPill: {
      backgroundColor: Colors.backgroundElevated,
      borderRadius: Radius.pill,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    gemsText: {
      color: Colors.gemBlue,
      fontWeight: '700',
    },
    loading: {
      marginTop: Spacing.xl,
    },
    content: {
      padding: Spacing.md,
      gap: Spacing.sm,
      paddingBottom: Spacing.xxl,
    },
    createCard: {
      gap: Spacing.xs,
      marginBottom: Spacing.sm,
    },
    label: {
      color: Colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
    },
    input: {
      color: Colors.text,
      fontSize: 15,
      paddingVertical: 4,
    },
    iconInput: {
      color: Colors.text,
      fontSize: 24,
    },
    createActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    rewardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    rewardIcon: {
      fontSize: 26,
    },
    rewardTexts: {
      flex: 1,
      gap: 2,
    },
    rewardTitle: {
      color: Colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    rewardCost: {
      color: Colors.gemBlue,
      fontSize: 13,
      fontWeight: '600',
    },
  });
}
