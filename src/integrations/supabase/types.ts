export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string | null
          coin_reward: number | null
          created_at: string | null
          description: string | null
          icon_name: string | null
          id: string
          is_enabled: boolean | null
          name: string
          requirement_type: string
          requirement_value: number
          xp_reward: number | null
        }
        Insert: {
          category?: string | null
          coin_reward?: number | null
          created_at?: string | null
          description?: string | null
          icon_name?: string | null
          id?: string
          is_enabled?: boolean | null
          name: string
          requirement_type: string
          requirement_value: number
          xp_reward?: number | null
        }
        Update: {
          category?: string | null
          coin_reward?: number | null
          created_at?: string | null
          description?: string | null
          icon_name?: string | null
          id?: string
          is_enabled?: boolean | null
          name?: string
          requirement_type?: string
          requirement_value?: number
          xp_reward?: number | null
        }
        Relationships: []
      }
      activity_feed: {
        Row: {
          city: string | null
          country: string | null
          created_at: string | null
          description: string | null
          id: string
          is_public: boolean | null
          metadata: Json | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          metadata?: Json | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          metadata?: Json | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_feed_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "pre_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      bills: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          paid_at: string | null
          payment_method: string | null
          session_id: string | null
          status: Database["public"]["Enums"]["payment_status"] | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          session_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          session_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          booking_date: string
          created_at: string | null
          duration_minutes: number | null
          guest_name: string | null
          guest_phone: string | null
          id: string
          player_count: number | null
          start_time: string
          station_id: string | null
          station_type: string | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          booking_date: string
          created_at?: string | null
          duration_minutes?: number | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          player_count?: number | null
          start_time: string
          station_id?: string | null
          station_type?: string | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          booking_date?: string
          created_at?: string | null
          duration_minutes?: number | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          player_count?: number | null
          start_time?: string
          station_id?: string | null
          station_type?: string | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "stations"
            referencedColumns: ["id"]
          },
        ]
      }
      cafe_settings: {
        Row: {
          address: string | null
          allow_overtime: boolean | null
          auto_power_off: boolean | null
          cafe_name: string | null
          closing_time: string | null
          coin_rate_per_minute: number | null
          contact_email: string | null
          contact_phone: string | null
          grace_period_minutes: number | null
          id: string
          logo_url: string | null
          opening_time: string | null
          overtime_rate_multiplier: number | null
          power_on_with_session: boolean | null
          signup_bonus: number | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          allow_overtime?: boolean | null
          auto_power_off?: boolean | null
          cafe_name?: string | null
          closing_time?: string | null
          coin_rate_per_minute?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          grace_period_minutes?: number | null
          id?: string
          logo_url?: string | null
          opening_time?: string | null
          overtime_rate_multiplier?: number | null
          power_on_with_session?: boolean | null
          signup_bonus?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          allow_overtime?: boolean | null
          auto_power_off?: boolean | null
          cafe_name?: string | null
          closing_time?: string | null
          coin_rate_per_minute?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          grace_period_minutes?: number | null
          id?: string
          logo_url?: string | null
          opening_time?: string | null
          overtime_rate_multiplier?: number | null
          power_on_with_session?: boolean | null
          signup_bonus?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      daily_missions: {
        Row: {
          coin_reward: number
          created_at: string | null
          description: string | null
          id: string
          is_enabled: boolean | null
          name: string
          requirement_type: string
          requirement_value: number
          xp_reward: number | null
        }
        Insert: {
          coin_reward: number
          created_at?: string | null
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          name: string
          requirement_type: string
          requirement_value: number
          xp_reward?: number | null
        }
        Update: {
          coin_reward?: number
          created_at?: string | null
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          name?: string
          requirement_type?: string
          requirement_value?: number
          xp_reward?: number | null
        }
        Relationships: []
      }
      devices: {
        Row: {
          created_at: string | null
          device_code: string
          device_name: string | null
          firmware_version: string | null
          id: string
          last_heartbeat: string | null
          power_state: boolean | null
          signal_strength: number | null
          station_id: string | null
          status: Database["public"]["Enums"]["device_status"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          device_code: string
          device_name?: string | null
          firmware_version?: string | null
          id?: string
          last_heartbeat?: string | null
          power_state?: boolean | null
          signal_strength?: number | null
          station_id?: string | null
          status?: Database["public"]["Enums"]["device_status"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          device_code?: string
          device_name?: string | null
          firmware_version?: string | null
          id?: string
          last_heartbeat?: string | null
          power_state?: boolean | null
          signal_strength?: number | null
          station_id?: string | null
          status?: Database["public"]["Enums"]["device_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devices_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "stations"
            referencedColumns: ["id"]
          },
        ]
      }
      launch_config: {
        Row: {
          data_type: string | null
          description: string | null
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: string
        }
        Insert: {
          data_type?: string | null
          description?: string | null
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: string
        }
        Update: {
          data_type?: string | null
          description?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "launch_config_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      notifications: {
        Row: {
          channel: string
          clicked_at: string | null
          content: string | null
          created_at: string | null
          delivered_at: string | null
          error_message: string | null
          id: string
          opened_at: string | null
          retry_count: number | null
          scheduled_at: string | null
          sent_at: string | null
          status: string | null
          subject: string | null
          template_data: Json | null
          template_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          channel: string
          clicked_at?: string | null
          content?: string | null
          created_at?: string | null
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          opened_at?: string | null
          retry_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string | null
          template_data?: Json | null
          template_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          channel?: string
          clicked_at?: string | null
          content?: string | null
          created_at?: string | null
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          opened_at?: string | null
          retry_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string | null
          template_data?: Json | null
          template_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "pre_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      pre_launch_challenges: {
        Row: {
          badge_url: string | null
          cooldown_hours: number | null
          created_at: string | null
          description: string | null
          difficulty: string | null
          end_date: string | null
          icon_name: string | null
          id: string
          is_active: boolean | null
          is_repeatable: boolean | null
          max_repeats: number | null
          requirement_count: number | null
          requirement_type: string | null
          reward_coins: number | null
          reward_xp: number | null
          sort_order: number | null
          start_date: string | null
          title: string
          type: string
        }
        Insert: {
          badge_url?: string | null
          cooldown_hours?: number | null
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          end_date?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          is_repeatable?: boolean | null
          max_repeats?: number | null
          requirement_count?: number | null
          requirement_type?: string | null
          reward_coins?: number | null
          reward_xp?: number | null
          sort_order?: number | null
          start_date?: string | null
          title: string
          type: string
        }
        Update: {
          badge_url?: string | null
          cooldown_hours?: number | null
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          end_date?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          is_repeatable?: boolean | null
          max_repeats?: number | null
          requirement_count?: number | null
          requirement_type?: string | null
          reward_coins?: number | null
          reward_xp?: number | null
          sort_order?: number | null
          start_date?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      pre_registrations: {
        Row: {
          bonus_coins: number | null
          challenge_count: number | null
          city: string | null
          converted_at: string | null
          country: string | null
          created_at: string | null
          email: string
          email_sent_at: string | null
          email_verified: boolean | null
          id: string
          ip_address: unknown
          last_active_at: string | null
          name: string
          notify_methods: Json | null
          phone: string | null
          phone_verified: boolean | null
          position: number
          referral_code: string
          referral_count: number | null
          referred_by: string | null
          sms_sent_at: string | null
          social_shares: number | null
          source: string | null
          status: string | null
          total_coins_earned: number | null
          updated_at: string | null
          user_agent: string | null
          username: string | null
          utm_campaign: string | null
        }
        Insert: {
          bonus_coins?: number | null
          challenge_count?: number | null
          city?: string | null
          converted_at?: string | null
          country?: string | null
          created_at?: string | null
          email: string
          email_sent_at?: string | null
          email_verified?: boolean | null
          id?: string
          ip_address?: unknown
          last_active_at?: string | null
          name: string
          notify_methods?: Json | null
          phone?: string | null
          phone_verified?: boolean | null
          position: number
          referral_code: string
          referral_count?: number | null
          referred_by?: string | null
          sms_sent_at?: string | null
          social_shares?: number | null
          source?: string | null
          status?: string | null
          total_coins_earned?: number | null
          updated_at?: string | null
          user_agent?: string | null
          username?: string | null
          utm_campaign?: string | null
        }
        Update: {
          bonus_coins?: number | null
          challenge_count?: number | null
          city?: string | null
          converted_at?: string | null
          country?: string | null
          created_at?: string | null
          email?: string
          email_sent_at?: string | null
          email_verified?: boolean | null
          id?: string
          ip_address?: unknown
          last_active_at?: string | null
          name?: string
          notify_methods?: Json | null
          phone?: string | null
          phone_verified?: boolean | null
          position?: number
          referral_code?: string
          referral_count?: number | null
          referred_by?: string | null
          sms_sent_at?: string | null
          social_shares?: number | null
          source?: string | null
          status?: string | null
          total_coins_earned?: number | null
          updated_at?: string | null
          user_agent?: string | null
          username?: string | null
          utm_campaign?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pre_registrations_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "pre_registrations"
            referencedColumns: ["referral_code"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          coin_balance: number | null
          created_at: string | null
          display_name: string | null
          id: string
          tier: Database["public"]["Enums"]["tier_level"] | null
          total_playtime_minutes: number | null
          total_xp: number | null
          updated_at: string | null
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          coin_balance?: number | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          tier?: Database["public"]["Enums"]["tier_level"] | null
          total_playtime_minutes?: number | null
          total_xp?: number | null
          updated_at?: string | null
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          coin_balance?: number | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          tier?: Database["public"]["Enums"]["tier_level"] | null
          total_playtime_minutes?: number | null
          total_xp?: number | null
          updated_at?: string | null
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      redemptions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          fulfilled_at: string | null
          id: string
          notes: string | null
          reward_id: string
          status: Database["public"]["Enums"]["redemption_status"] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          fulfilled_at?: string | null
          id?: string
          notes?: string | null
          reward_id: string
          status?: Database["public"]["Enums"]["redemption_status"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          fulfilled_at?: string | null
          id?: string
          notes?: string | null
          reward_id?: string
          status?: Database["public"]["Enums"]["redemption_status"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          category: string | null
          coin_cost: number
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_enabled: boolean | null
          is_popular: boolean | null
          name: string
          stock_count: number | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          coin_cost: number
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_enabled?: boolean | null
          is_popular?: boolean | null
          name: string
          stock_count?: number | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          coin_cost?: number
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_enabled?: boolean | null
          is_popular?: boolean | null
          name?: string
          stock_count?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sessions: {
        Row: {
          bill_amount: number | null
          coins_earned: number | null
          created_at: string | null
          ended_at: string | null
          id: string
          notes: string | null
          paused_at: string | null
          started_at: string | null
          station_id: string
          status: Database["public"]["Enums"]["session_status"] | null
          total_paused_minutes: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          bill_amount?: number | null
          coins_earned?: number | null
          created_at?: string | null
          ended_at?: string | null
          id?: string
          notes?: string | null
          paused_at?: string | null
          started_at?: string | null
          station_id: string
          status?: Database["public"]["Enums"]["session_status"] | null
          total_paused_minutes?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          bill_amount?: number | null
          coins_earned?: number | null
          created_at?: string | null
          ended_at?: string | null
          id?: string
          notes?: string | null
          paused_at?: string | null
          started_at?: string | null
          station_id?: string
          status?: Database["public"]["Enums"]["session_status"] | null
          total_paused_minutes?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "stations"
            referencedColumns: ["id"]
          },
        ]
      }
      social_shares: {
        Row: {
          clicked: boolean | null
          clicked_at: string | null
          conversions: number | null
          created_at: string | null
          id: string
          ip_address: unknown
          platform: string
          referrer_code: string | null
          shared_url: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          clicked?: boolean | null
          clicked_at?: string | null
          conversions?: number | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          platform: string
          referrer_code?: string | null
          shared_url: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          clicked?: boolean | null
          clicked_at?: string | null
          conversions?: number | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          platform?: string
          referrer_code?: string | null
          shared_url?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_shares_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "pre_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      stations: {
        Row: {
          created_at: string | null
          current_session_id: string | null
          device_id: string | null
          hourly_rate: number | null
          id: string
          is_available: boolean | null
          name: string
          station_number: number
          station_type: string | null
          status: Database["public"]["Enums"]["station_status"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          current_session_id?: string | null
          device_id?: string | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean | null
          name: string
          station_number: number
          station_type?: string | null
          status?: Database["public"]["Enums"]["station_status"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_session_id?: string | null
          device_id?: string | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean | null
          name?: string
          station_number?: number
          station_type?: string | null
          status?: Database["public"]["Enums"]["station_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_current_session"
            columns: ["current_session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stations_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          reference_id: string | null
          reference_type: string | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          reference_id?: string | null
          reference_type?: string | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          reference_id?: string | null
          reference_type?: string | null
          type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          created_at: string | null
          id: string
          progress: number | null
          unlocked_at: string | null
          user_id: string
        }
        Insert: {
          achievement_id: string
          created_at?: string | null
          id?: string
          progress?: number | null
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          created_at?: string | null
          id?: string
          progress?: number | null
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_challenges: {
        Row: {
          challenge_id: string
          claim_attempts: number | null
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          id: string
          last_claim_at: string | null
          progress: number | null
          reward_claimed: boolean | null
          reward_claimed_at: string | null
          target: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          challenge_id: string
          claim_attempts?: number | null
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          last_claim_at?: string | null
          progress?: number | null
          reward_claimed?: boolean | null
          reward_claimed_at?: string | null
          target: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          claim_attempts?: number | null
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          last_claim_at?: string | null
          progress?: number | null
          reward_claimed?: boolean | null
          reward_claimed_at?: string | null
          target?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenges_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "pre_launch_challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_challenges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "pre_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_missions: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          mission_date: string | null
          mission_id: string
          progress: number | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          mission_date?: string | null
          mission_id: string
          progress?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          mission_date?: string | null
          mission_id?: string
          progress?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_missions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "daily_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      pre_launch_stats: {
        Row: {
          challenges_completed: number | null
          referral_signups: number | null
          registrations_today: number | null
          total_coins_distributed: number | null
          total_registrations: number | null
          total_social_shares: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      complete_challenge: {
        Args: { p_challenge_id: string; p_user_id: string }
        Returns: boolean
      }
      get_waitlist_status: {
        Args: { p_user_id: string }
        Returns: {
          current_position: number
          referrals_needed: number
          tier: string
          tier_benefits: string
          total_registrations: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff_or_admin: { Args: { _user_id: string }; Returns: boolean }
      redeem_reward_atomic: {
        Args: { p_reward_id: string; p_user_id: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "staff" | "customer"
      device_status: "online" | "offline" | "pairing"
      payment_status: "pending" | "paid" | "cancelled"
      redemption_status: "pending" | "approved" | "rejected" | "fulfilled"
      session_status: "running" | "paused" | "completed"
      station_status: "online" | "offline" | "maintenance"
      tier_level: "bronze" | "silver" | "gold" | "diamond"
      transaction_type: "earn" | "spend" | "bonus" | "adjustment"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "staff", "customer"],
      device_status: ["online", "offline", "pairing"],
      payment_status: ["pending", "paid", "cancelled"],
      redemption_status: ["pending", "approved", "rejected", "fulfilled"],
      session_status: ["running", "paused", "completed"],
      station_status: ["online", "offline", "maintenance"],
      tier_level: ["bronze", "silver", "gold", "diamond"],
      transaction_type: ["earn", "spend", "bonus", "adjustment"],
    },
  },
} as const
