// Appwrite Collection IDs - These need to be configured in Appwrite Console
// Replace these with your actual collection IDs after creating them

export const APPWRITE_CONFIG = {
  DATABASE_ID: 'arcade_os',
  
  // Collection IDs - Fill in after creating collections in Appwrite
  COLLECTIONS: {
    profiles: import.meta.env.VITE_APPWRITE_COLLECTION_PROFILES || 'profiles',
    user_roles: import.meta.env.VITE_APPWRITE_COLLECTION_USER_ROLES || 'user_roles',
    stations: import.meta.env.VITE_APPWRITE_COLLECTION_STATIONS || 'stations',
    devices: import.meta.env.VITE_APPWRITE_COLLECTION_DEVICES || 'devices',
    sessions: import.meta.env.VITE_APPWRITE_COLLECTION_SESSIONS || 'sessions',
    rewards: import.meta.env.VITE_APPWRITE_COLLECTION_REWARDS || 'rewards',
    redemptions: import.meta.env.VITE_APPWRITE_COLLECTION_REDEMPTIONS || 'redemptions',
    achievements: import.meta.env.VITE_APPWRITE_COLLECTION_ACHIEVEMENTS || 'achievements',
    user_achievements: import.meta.env.VITE_APPWRITE_COLLECTION_USER_ACHIEVEMENTS || 'user_achievements',
    transactions: import.meta.env.VITE_APPWRITE_COLLECTION_TRANSACTIONS || 'transactions',
    bills: import.meta.env.VITE_APPWRITE_COLLECTION_BILLS || 'bills',
    daily_missions: import.meta.env.VITE_APPWRITE_COLLECTION_DAILY_MISSIONS || 'daily_missions',
    user_missions: import.meta.env.VITE_APPWRITE_COLLECTION_USER_MISSIONS || 'user_missions',
    bookings: import.meta.env.VITE_APPWRITE_COLLECTION_BOOKINGS || 'bookings',
    cafe_settings: import.meta.env.VITE_APPWRITE_COLLECTION_CAFE_SETTINGS || 'cafe_settings',
    pre_registrations: import.meta.env.VITE_APPWRITE_COLLECTION_PRE_REGISTRATIONS || 'pre_registrations',
    user_challenges: import.meta.env.VITE_APPWRITE_COLLECTION_USER_CHALLENGES || 'user_challenges',
    pre_launch_challenges: import.meta.env.VITE_APPWRITE_COLLECTION_PRE_LAUNCH_CHALLENGES || 'pre_launch_challenges',
    social_shares: import.meta.env.VITE_APPWRITE_COLLECTION_SOCIAL_SHARES || 'social_shares',
  },

  // Team IDs for roles
  TEAMS: {
    admins: import.meta.env.VITE_APPWRITE_TEAM_ADMINS || 'admins',
    staff: import.meta.env.VITE_APPWRITE_TEAM_STAFF || 'staff',
    customers: import.meta.env.VITE_APPWRITE_TEAM_CUSTOMERS || 'customers',
  }
};

// Enum types that map to Supabase enums
export type AppRole = 'admin' | 'staff' | 'customer';
export type TierLevel = 'bronze' | 'silver' | 'gold' | 'diamond';
export type SessionStatus = 'running' | 'paused' | 'completed';
export type StationStatus = 'online' | 'offline' | 'maintenance';
export type DeviceStatus = 'online' | 'offline' | 'pairing';
export type RedemptionStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';
export type PaymentStatus = 'pending' | 'paid' | 'cancelled';
export type TransactionType = 'earn' | 'spend' | 'bonus' | 'adjustment';

// TypeScript interfaces matching Supabase types
export interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  tier: TierLevel | null;
  total_xp: number | null;
  coin_balance: number | null;
  total_playtime_minutes: number | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string | null;
}

export interface Station {
  id: string;
  name: string;
  station_number: number;
  station_type: string | null;
  status: StationStatus | null;
  current_session_id: string | null;
  device_id: string | null;
  hourly_rate: number | null;
  is_available: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Device {
  id: string;
  device_code: string;
  device_name: string | null;
  station_id: string | null;
  status: DeviceStatus | null;
  power_state: boolean | null;
  last_heartbeat: string | null;
  firmware_version: string | null;
  signal_strength: number | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Session {
  id: string;
  user_id: string;
  station_id: string;
  status: SessionStatus | null;
  started_at: string | null;
  ended_at: string | null;
  paused_at: string | null;
  total_paused_minutes: number | null;
  coins_earned: number | null;
  bill_amount: number | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Reward {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  coin_cost: number;
  stock_count: number | null;
  image_url: string | null;
  is_popular: boolean | null;
  is_enabled: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Redemption {
  id: string;
  user_id: string;
  reward_id: string;
  status: RedemptionStatus | null;
  approved_by: string | null;
  approved_at: string | null;
  fulfilled_at: string | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Achievement {
  id: string;
  name: string;
  description: string | null;
  icon_name: string | null;
  category: string | null;
  xp_reward: number | null;
  coin_reward: number | null;
  requirement_type: string;
  requirement_value: number;
  is_enabled: boolean | null;
  created_at: string | null;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  progress: number | null;
  unlocked_at: string | null;
  created_at: string | null;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  balance_after: number;
  reference_type: string | null;
  reference_id: string | null;
  description: string | null;
  created_by: string | null;
  created_at: string | null;
}

export interface Bill {
  id: string;
  user_id: string;
  session_id: string | null;
  amount: number;
  status: PaymentStatus | null;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string | null;
}

export interface DailyMission {
  id: string;
  name: string;
  description: string | null;
  requirement_type: string;
  requirement_value: number;
  coin_reward: number;
  xp_reward: number | null;
  is_enabled: boolean | null;
  created_at: string | null;
}

export interface UserMission {
  id: string;
  user_id: string;
  mission_id: string;
  progress: number | null;
  completed_at: string | null;
  mission_date: string | null;
  created_at: string | null;
}

export interface Booking {
  id: string;
  user_id: string | null;
  station_id: string | null;
  station_type: string | null;
  player_count: number | null;
  booking_date: string;
  start_time: string;
  duration_minutes: number | null;
  status: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  created_at: string | null;
}

export interface CafeSettings {
  id: string;
  cafe_name: string | null;
  logo_url: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  address: string | null;
  opening_time: string | null;
  closing_time: string | null;
  coin_rate_per_minute: number | null;
  signup_bonus: number | null;
  overtime_rate_multiplier: number | null;
  power_on_with_session: boolean | null;
  auto_power_off: boolean | null;
  grace_period_minutes: number | null;
  allow_overtime: boolean | null;
  updated_at: string | null;
}