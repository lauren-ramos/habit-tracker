export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      habit_logs: {
        Row: {
          checkins_done: number
          completed: boolean
          created_at: string
          date: string
          gems_earned: number
          habit_id: string
          id: string
          note: string | null
          photo_url: string | null
          subtasks_done: string[]
          user_id: string
          xp_earned: number
        }
        Insert: {
          checkins_done?: number
          completed?: boolean
          created_at?: string
          date: string
          gems_earned?: number
          habit_id: string
          id?: string
          note?: string | null
          photo_url?: string | null
          subtasks_done?: string[]
          user_id: string
          xp_earned?: number
        }
        Update: {
          checkins_done?: number
          completed?: boolean
          created_at?: string
          date?: string
          gems_earned?: number
          habit_id?: string
          id?: string
          note?: string | null
          photo_url?: string | null
          subtasks_done?: string[]
          user_id?: string
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_templates: {
        Row: {
          category: string
          description: string | null
          difficulty: string
          habit_type: string
          icon: string
          id: string
          sort_order: number
          title: string
        }
        Insert: {
          category: string
          description?: string | null
          difficulty?: string
          habit_type?: string
          icon: string
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          category?: string
          description?: string | null
          difficulty?: string
          habit_type?: string
          icon?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      habits: {
        Row: {
          category: string
          color: string | null
          completion_criteria: string
          completion_target: number | null
          created_at: string
          daily_checkins: number
          difficulty: string
          frequency: Json
          habit_type: string
          icon: string
          id: string
          is_archived: boolean
          reminder_time: string | null
          tags: string[]
          title: string
          user_id: string
          why: string | null
        }
        Insert: {
          category?: string
          color?: string | null
          completion_criteria?: string
          completion_target?: number | null
          created_at?: string
          daily_checkins?: number
          difficulty?: string
          frequency?: Json
          habit_type?: string
          icon?: string
          id?: string
          is_archived?: boolean
          reminder_time?: string | null
          tags?: string[]
          title: string
          user_id: string
          why?: string | null
        }
        Update: {
          category?: string
          color?: string | null
          completion_criteria?: string
          completion_target?: number | null
          created_at?: string
          daily_checkins?: number
          difficulty?: string
          frequency?: Json
          habit_type?: string
          icon?: string
          id?: string
          is_archived?: boolean
          reminder_time?: string | null
          tags?: string[]
          title?: string
          user_id?: string
          why?: string | null
        }
        Relationships: []
      }
      habit_subtasks: {
        Row: {
          created_at: string
          habit_id: string
          id: string
          sort_order: number
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          habit_id: string
          id?: string
          sort_order?: number
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          habit_id?: string
          id?: string
          sort_order?: number
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_subtasks_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_key: string
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_key: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_key?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_key: string
          created_at: string
          gems: number
          hp: number
          id: string
          last_processed_date: string
          level: number
          max_hp: number
          username: string
          xp: number
          xp_to_next: number
        }
        Insert: {
          avatar_key?: string
          created_at?: string
          gems?: number
          hp?: number
          id: string
          last_processed_date?: string
          level?: number
          max_hp?: number
          username?: string
          xp?: number
          xp_to_next?: number
        }
        Update: {
          avatar_key?: string
          created_at?: string
          gems?: number
          hp?: number
          id?: string
          last_processed_date?: string
          level?: number
          max_hp?: number
          username?: string
          xp?: number
          xp_to_next?: number
        }
        Relationships: []
      }
      reward_redemptions: {
        Row: {
          id: string
          redeemed_at: string
          reward_id: string
          user_id: string
        }
        Insert: {
          id?: string
          redeemed_at?: string
          reward_id: string
          user_id: string
        }
        Update: {
          id?: string
          redeemed_at?: string
          reward_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          cost_gems: number
          created_at: string
          icon: string
          id: string
          title: string
          user_id: string
        }
        Insert: {
          cost_gems?: number
          created_at?: string
          icon?: string
          id?: string
          title: string
          user_id: string
        }
        Update: {
          cost_gems?: number
          created_at?: string
          icon?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database["public"]

export type Tables<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Update"]
