import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import type { Reward } from '@/types/domain';

export function useRewards() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: ['rewards', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Reward[]> => {
      const { data, error } = await supabase
        .from('rewards')
        .select('*')
        .eq('user_id', userId!)
        .order('cost_gems', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateReward() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { title: string; icon: string; cost_gems: number }) => {
      if (!userId) throw new Error('Not authenticated');
      const { error } = await supabase.from('rewards').insert({ ...input, user_id: userId });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rewards', userId] }),
  });
}

export function useRedeemReward() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reward: Reward) => {
      if (!userId) throw new Error('Not authenticated');

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('gems')
        .eq('id', userId)
        .single();
      if (profileError) throw profileError;
      if (profile.gems < reward.cost_gems) throw new Error('Gemas insuficientes');

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ gems: profile.gems - reward.cost_gems })
        .eq('id', userId);
      if (updateError) throw updateError;

      const { error: redeemError } = await supabase
        .from('reward_redemptions')
        .insert({ reward_id: reward.id, user_id: userId });
      if (redeemError) throw redeemError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['redemptions', userId] });
    },
  });
}

export function useRedemptions() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: ['redemptions', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reward_redemptions')
        .select('*, rewards(title, icon)')
        .eq('user_id', userId!)
        .order('redeemed_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
  });
}
