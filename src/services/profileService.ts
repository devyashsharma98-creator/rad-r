/**
 * Profile Service
 * Manages user profiles and roles
 */

import { supabase } from "@/integrations/supabase/client";

export interface Profile {
    user_id: string;
    username: string | null;
    display_name: string | null;
    avatar_url?: string;
    tier?: "bronze" | "silver" | "gold" | "diamond";
    coin_balance?: number;
}

export interface UserRole {
    role: "admin" | "staff" | "customer";
}

export interface AdminUser extends Profile {
    id: string;
    roles: UserRole[];
    redemption_count: number;
    total_playtime_minutes: number;
    total_xp: number;
    created_at: string;
}

/**
 * Get all profiles with basic info
 */
export async function getAllProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase
        .from("profiles")
        .select("user_id, username, display_name, avatar_url, tier, coin_balance")
        .order("display_name");

    if (error) throw error;
    return data || [];
}

/**
 * Get profile by user ID
 */
export async function getProfileByUserId(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .single();

    if (error) return null;
    return data;
}

/**
 * Get all users with roles and stats for admin dashboard
 */
export async function getAdminUsers(): Promise<AdminUser[]> {
    // Fetch profiles
    const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

    if (pError) throw pError;

    // Fetch roles
    const { data: roles, error: rError } = await supabase
        .from("user_roles")
        .select("user_id, role");

    if (rError) throw rError;

    // Fetch redemption counts (this is a bit heavy, in production we might use a view or count aggregation)
    const { data: redemptions, error: redError } = await supabase
        .from("redemptions")
        .select("user_id");

    if (redError) throw redError;

    // Map together
    return (profiles || []).map(p => ({
        ...p,
        roles: roles?.filter(r => r.user_id === p.user_id) || [],
        redemption_count: redemptions?.filter(r => r.user_id === p.user_id).length || 0,
    } as AdminUser));
}

/**
 * Update display_name and avatar_url for a user
 */
export async function updateProfile(
    userId: string,
    updates: { display_name?: string; avatar_url?: string }
): Promise<void> {
    const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", userId);

    if (error) throw error;
}

/**
 * Adjust user coins and record transaction
 */
export async function adjustCoins(
    userId: string,
    amount: number,
    reason: string
): Promise<number> {
    // Get current balance first
    const { data: profile, error: fetchError } = await supabase
        .from("profiles")
        .select("coin_balance")
        .eq("user_id", userId)
        .single();

    if (fetchError) throw fetchError;

    const newBalance = Math.max(0, (profile?.coin_balance || 0) + amount);

    // Update profile balance
    const { error: profileError } = await supabase
        .from("profiles")
        .update({ coin_balance: newBalance })
        .eq("user_id", userId);

    if (profileError) throw profileError;

    // Create transaction record
    const { error: txError } = await supabase
        .from("transactions")
        .insert({
            user_id: userId,
            type: "adjustment",
            amount: amount,
            balance_after: newBalance,
            reference_type: "manual_adjustment",
            description: reason,
        });

    if (txError) throw txError;

    return newBalance;
}
