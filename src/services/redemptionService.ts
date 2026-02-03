/**
 * Redemption Service
 * Manages reward redemptions
 */

import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "./profileService";

export interface Redemption {
    id: string;
    user_id: string;
    reward_id: string;
    status: "pending" | "approved" | "rejected" | "fulfilled";
    created_at: string;
    rewards?: {
        name: string;
        coin_cost?: number;
    } | null;
}

type ProfileSummary = Pick<Profile, "user_id" | "display_name" | "username">;

export interface RedemptionWithInfo extends Redemption {
    profiles?: ProfileSummary | null;
}

/**
 * Get pending redemptions (Manual Join)
 */
export async function getPendingRedemptions(limit = 10): Promise<RedemptionWithInfo[]> {
    // 1. Fetch redemptions
    const { data: redemptions, error: rError } = await supabase
        .from("redemptions")
        .select("*, rewards(name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(limit);

    if (rError) throw rError;
    if (!redemptions || redemptions.length === 0) return [];

    // 2. Fetch profiles
    const userIds = Array.from(new Set(redemptions.map(r => r.user_id)));
    const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

    if (pError) throw pError;

    // 3. Map together
    return redemptions.map(redemption => ({
        ...redemption,
        profiles: profiles?.find(p => p.user_id === redemption.user_id) || null,
    }));
}

/**
 * Get all redemptions with profiles and rewards (Manual Join)
 */
export async function getAllRedemptions(): Promise<RedemptionWithInfo[]> {
    // 1. Fetch redemptions
    const { data: redemptions, error: rError } = await supabase
        .from("redemptions")
        .select("*, rewards(name, coin_cost)")
        .order("created_at", { ascending: false });

    if (rError) throw rError;
    if (!redemptions || redemptions.length === 0) return [];

    // 2. Fetch profiles
    const userIds = Array.from(new Set(redemptions.map(r => r.user_id)));
    const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

    if (pError) throw pError;

    // 3. Map together
    return redemptions.map(redemption => ({
        ...redemption,
        profiles: profiles?.find(p => p.user_id === redemption.user_id) || null,
    }));
}

/**
 * Update redemption status
 */
export async function updateRedemptionStatus(
    id: string,
    status: Redemption["status"]
): Promise<void> {
    const { error } = await supabase
        .from("redemptions")
        .update({ status })
        .eq("id", id);

    if (error) throw error;
}
