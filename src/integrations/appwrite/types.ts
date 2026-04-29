export const APPWRITE_CONFIG = {
  DATABASE_ID: (import.meta.env.VITE_APPWRITE_DATABASE_ID || "arcade_os").trim(),

  COLLECTIONS: {
    profiles: import.meta.env.VITE_APPWRITE_COLLECTION_PROFILES || "profiles",
    user_roles: import.meta.env.VITE_APPWRITE_COLLECTION_USER_ROLES || "user_roles",
    stations: import.meta.env.VITE_APPWRITE_COLLECTION_STATIONS || "stations",
    devices: import.meta.env.VITE_APPWRITE_COLLECTION_DEVICES || "devices",
    sessions: import.meta.env.VITE_APPWRITE_COLLECTION_SESSIONS || "sessions",
    rewards: import.meta.env.VITE_APPWRITE_COLLECTION_REWARDS || "rewards",
    redemptions: import.meta.env.VITE_APPWRITE_COLLECTION_REDEMPTIONS || "redemptions",
    achievements: import.meta.env.VITE_APPWRITE_COLLECTION_ACHIEVEMENTS || "achievements",
    user_achievements: import.meta.env.VITE_APPWRITE_COLLECTION_USER_ACHIEVEMENTS || "user_achievements",
    transactions: import.meta.env.VITE_APPWRITE_COLLECTION_TRANSACTIONS || "transactions",
    bills: import.meta.env.VITE_APPWRITE_COLLECTION_BILLS || "bills",
    daily_missions: import.meta.env.VITE_APPWRITE_COLLECTION_DAILY_MISSIONS || "daily_missions",
    user_missions: import.meta.env.VITE_APPWRITE_COLLECTION_USER_MISSIONS || "user_missions",
    bookings: import.meta.env.VITE_APPWRITE_COLLECTION_BOOKINGS || "bookings",
    cafe_settings: import.meta.env.VITE_APPWRITE_COLLECTION_CAFE_SETTINGS || "cafe_settings",
    pre_registrations: import.meta.env.VITE_APPWRITE_COLLECTION_PRE_REGISTRATIONS || "pre_registrations",
    user_challenges: import.meta.env.VITE_APPWRITE_COLLECTION_USER_CHALLENGES || "user_challenges",
    pre_launch_challenges: import.meta.env.VITE_APPWRITE_COLLECTION_PRE_LAUNCH_CHALLENGES || "pre_launch_challenges",
    social_shares: import.meta.env.VITE_APPWRITE_COLLECTION_SOCIAL_SHARES || "social_shares",
    launch_config: import.meta.env.VITE_APPWRITE_COLLECTION_LAUNCH_CONFIG || "launch_config",
    coin_purchases: import.meta.env.VITE_APPWRITE_COLLECTION_COIN_PURCHASES || "coin_purchases",
    event_subscribers: import.meta.env.VITE_APPWRITE_COLLECTION_EVENT_SUBSCRIBERS || "event_subscribers",
    home_reviews: import.meta.env.VITE_APPWRITE_COLLECTION_HOME_REVIEWS || "home_reviews",
    survey_responses: import.meta.env.VITE_APPWRITE_COLLECTION_SURVEY_RESPONSES || "survey_responses",
  },

  TEAMS: {
    admins: import.meta.env.VITE_APPWRITE_TEAM_ADMINS || "admins",
    staff: import.meta.env.VITE_APPWRITE_TEAM_STAFF || "staff",
    customers: import.meta.env.VITE_APPWRITE_TEAM_CUSTOMERS || "customers",
  },

  BUCKETS: {
    profile_avatars: import.meta.env.VITE_APPWRITE_BUCKET_PROFILE_AVATARS || "profile_avatars",
  },

  TOPICS: {
    radroom_updates: import.meta.env.VITE_APPWRITE_TOPIC_UPDATES || "radroom_updates",
  },

  FUNCTIONS: {
    radroom_ops: import.meta.env.VITE_APPWRITE_FUNCTION_RADROOM_OPS || "radroom_ops",
  },
} as const;

export interface AppwriteDocument {
  $id: string;
  $createdAt?: string;
  $updatedAt?: string;
}

export type AppRole = "admin" | "staff" | "customer";
export type TierLevel = "bronze" | "silver" | "gold" | "diamond";
export type SessionStatus = "running" | "paused" | "completed";
export type StationStatus = "online" | "offline" | "maintenance";
export type DeviceStatus = "online" | "offline" | "pairing";
export type RedemptionStatus = "pending" | "approved" | "rejected" | "fulfilled";
export type PaymentStatus = "pending" | "paid" | "cancelled";
export type TransactionType = "earn" | "spend" | "bonus" | "adjustment";

export interface Profile extends AppwriteDocument {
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

export interface UserRole extends AppwriteDocument {
  user_id: string;
  role: AppRole;
  created_at: string | null;
}

export interface Station extends AppwriteDocument {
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

export interface Device extends AppwriteDocument {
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

export interface Session extends AppwriteDocument {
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

export interface Reward extends AppwriteDocument {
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

export interface Redemption extends AppwriteDocument {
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

export interface Achievement extends AppwriteDocument {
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

export interface UserAchievement extends AppwriteDocument {
  user_id: string;
  achievement_id: string;
  progress: number | null;
  unlocked_at: string | null;
  created_at: string | null;
}

export interface Transaction extends AppwriteDocument {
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

export interface Bill extends AppwriteDocument {
  user_id: string;
  session_id: string | null;
  amount: number;
  status: PaymentStatus | null;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string | null;
}

export interface DailyMission extends AppwriteDocument {
  name: string;
  description: string | null;
  requirement_type: string;
  requirement_value: number;
  coin_reward: number;
  xp_reward: number | null;
  is_enabled: boolean | null;
  created_at: string | null;
}

export interface UserMission extends AppwriteDocument {
  user_id: string;
  mission_id: string;
  progress: number | null;
  completed_at: string | null;
  mission_date: string | null;
  created_at: string | null;
}

export interface Booking extends AppwriteDocument {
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

export interface CafeSettings extends AppwriteDocument {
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

export interface CoinPurchase extends AppwriteDocument {
  user_id: string;
  amount: number;
  coins_to_add: number;
  payment_method: string;
  payment_reference: string | null;
  status: "pending" | "approved" | "rejected";
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface LaunchConfigEntry extends AppwriteDocument {
  key: string;
  value: string;
  description: string | null;
  data_type: string | null;
  updated_by: string | null;
  updated_at: string | null;
}

export interface PreRegistration extends AppwriteDocument {
  email: string;
  name: string;
  phone: string | null;
  position: number;
  referral_code: string;
  referral_count: number | null;
  referred_by: string | null;
  bonus_coins: number | null;
  social_shares: number | null;
  challenge_count: number | null;
  total_coins_earned: number | null;
  status: string | null;
  source: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface PreLaunchChallenge extends AppwriteDocument {
  title: string;
  description: string | null;
  type: string;
  reward_coins: number | null;
  reward_xp: number | null;
  difficulty: string | null;
  requirement_type: string | null;
  requirement_count: number | null;
  icon_name: string | null;
  is_active: boolean | null;
  sort_order: number | null;
}

export interface UserChallenge extends AppwriteDocument {
  user_id: string;
  challenge_id: string;
  completed: boolean | null;
  progress: number | null;
  target: number;
  completed_at: string | null;
  reward_claimed: boolean | null;
  reward_claimed_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface SocialShare extends AppwriteDocument {
  user_id: string;
  platform: string;
  shared_url: string;
  referrer_code: string | null;
  conversions: number | null;
  clicked: boolean | null;
  clicked_at: string | null;
  created_at: string | null;
}

export interface EventSubscriber extends AppwriteDocument {
  email: string;
  event_name: string;
  source: string | null;
  created_at: string | null;
}

export interface HomeReview extends AppwriteDocument {
  name: string;
  email: string;
  rating: number;
  review_text: string;
  location: string | null;
  status: "pending" | "approved" | "rejected";
  source: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface SurveyResponse extends AppwriteDocument {
  email: string;
  coffee_preference: string | null;
  coffee_styles: string | null;
  playstation_genres: string | null;
  cafe_games: string | null;
  dj_interest: string | null;
  answers_json: string | null;
  source: string | null;
  created_at: string | null;
}

export interface AdminUser extends Profile {
  roles: UserRole[];
  redemption_count: number;
}
