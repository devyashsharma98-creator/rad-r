/**
 * Redemption Service
 * Manages reward redemptions
 */

import { supabase } from "@/integrations/supabase/client";

export interface Redemption {
    id: string;
    user_id: string;
    reward_id: string;
    status: "pending" | "approved" | "rejected" | "fulfilled";
    created_at: string;
    rewards?: {
        name: string;
    } | null;
}

/**
 * Get pending redemptions
 */
export async function getPendingRedemptions(limit = 10): Promise<Redemption[]> {
    const { data, error } = await supabase
        .from("redemptions")
        .select("*, rewards(name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(limit);

    if (error) throw error;
    return data || [];
}

/**
 * Get all redemptions with profiles and rewards
 */
export async function getAllRedemptions(): Promise<(Redemption & { profiles: any })[]> {
    const { data, error } = await supabase
        .from("redemptions")
        .select("*, rewards(name, coin_cost), profiles(display_name, username)")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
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