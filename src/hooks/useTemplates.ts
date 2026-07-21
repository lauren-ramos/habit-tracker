import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import type { HabitTemplate } from '@/types/domain';

export function useTemplates() {
  return useQuery({
    queryKey: ['templates'],
    queryFn: async (): Promise<HabitTemplate[]> => {
      const { data, error } = await supabase.from('habit_templates').select('*').order('sort_order');
      if (error) throw error;
      return data as unknown as HabitTemplate[];
    },
  });
}
