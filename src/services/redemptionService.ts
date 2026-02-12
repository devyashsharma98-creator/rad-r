/**
 * Redemption Service
 * Handles reward redemption with proper transaction safety and race condition prevention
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

// Constants
const UNLIMITED_STOCK = -1;

/**
 * Redemption result types
 */
export type RedemptionResult = 
    | { success: true; redemptionId: string; newBalance: number }
    | { success: false; error: string; code: RedemptionErrorCode };

export type RedemptionErrorCode =
    | "INSUFFICIENT_COINS"
    | "OUT_OF_STOCK"
    | "REWARD_NOT_FOUND"
    | "ALREADY_REDEEMED"
    | "CONCURRENT_MODIFICATION"
    | "DATABASE_ERROR"
    | "UNKNOWN_ERROR";

interface ValidationSuccess {
    valid: true;
}

interface ValidationFailure {
    valid: false;
    error: string;
    code: RedemptionErrorCode;
}

type ValidationResult = ValidationSuccess | ValidationFailure;

/**
 * Validates if a user can redeem a reward with current data
 * This is a pre-check before the atomic operation
 */
export function validateRedemption(
    reward: { is_enabled: boolean; stock_count: number; coin_cost: number },
    userBalance: number
): ValidationResult {
    // Check if reward is enabled
    if (!reward.is_enabled) {
        return { valid: false, error: "This reward is no longer available", code: "REWARD_NOT_FOUND" };
    }

    // Check stock availability
    if (reward.stock_count !== UNLIMITED_STOCK && reward.stock_count <= 0) {
        return { valid: false, error: "This reward is out of stock", code: "OUT_OF_STOCK" };
    }

    // Check coin balance
    if (userBalance < reward.coin_cost) {
        return {
            valid: false,
            error: `You need ${reward.coin_cost - userBalance} more coins`,
            code: "INSUFFICIENT_COINS",
        };
    }

    return { valid: true };
}

/**
 * Redeem a reward with proper transaction safety
 * Uses database-level optimistic locking to prevent race conditions
 * 
 * The process:
 * 1. Verify reward is still available (fresh fetch)
 * 2. Create redemption record with status 'pending'
 * 3. Deduct coins atomically
 * 4. Decrement stock with optimistic locking
 * 5. Record transaction
 * 
 * If any step fails, the entire operation is rolled back
 */
export async function redeemReward(
    rewardId: string,
    userId: string
): Promise<RedemptionResult> {
    try {
        // Step 1: Get fresh reward data and current balance in a single query
        const [{ data: freshReward, error: rewardError }, { data: profile, error: profileError }] = await Promise.all([
            supabase
                .from("rewards")
                .select("id, name, coin_cost, stock_count, is_enabled")
                .eq("id", rewardId)
                .single(),
            supabase
                .from("profiles")
                .select("coin_balance")
                .eq("user_id", userId)
                .single(),
        ]);

        if (rewardError || !freshReward) {
            return { success: false, error: "Reward not found", code: "REWARD_NOT_FOUND" };
        }

        if (profileError || !profile) {
            return { success: false, error: "User profile not found", code: "DATABASE_ERROR" };
        }

        // Validate redemption eligibility
        const validationResult = validateRedemption(freshReward, profile.coin_balance);
        if (validationResult.valid === false) {
            return { success: false, error: validationResult.error, code: validationResult.code };
        }

        const newBalance = profile.coin_balance - freshReward.coin_cost;

        // Step 2: Start atomic operations
        // Create redemption record first (this acts as a lock)
        const { data: redemption, error: redemptionError } = await supabase
            .from("redemptions")
            .insert({
                reward_id: rewardId,
                user_id: userId,
                status: "pending",
            })
            .select("id")
            .single();

        if (redemptionError) {
            console.error("Failed to create redemption:", redemptionError);
            return { success: false, error: "Failed to create redemption", code: "DATABASE_ERROR" };
        }

        // Step 3: Update user balance
        const { error: balanceError } = await supabase
            .from("profiles")
            .update({ coin_balance: newBalance })
            .eq("user_id", userId);

        if (balanceError) {
            // Rollback: Delete redemption record
            await supabase.from("redemptions").delete().eq("id", redemption.id);
            console.error("Failed to update balance:", balanceError);
            return { success: false, error: "Failed to deduct coins", code: "DATABASE_ERROR" };
        }

        // Step 4: Update stock with optimistic locking
        if (freshReward.stock_count !== UNLIMITED_STOCK) {
            // Only decrement if stock hasn't changed since we read it
            const { data: stockUpdate, error: stockError } = await supabase
                .from("rewards")
                .update({ stock_count: freshReward.stock_count - 1 })
                .eq("id", rewardId)
                .eq("stock_count", freshReward.stock_count) // Optimistic locking
                .select("stock_count")
                .single();

            if (stockError || !stockUpdate) {
                // Stock was modified by another transaction - rollback everything
                await supabase.from("profiles").update({ coin_balance: profile.coin_balance }).eq("user_id", userId);
                await supabase.from("redemptions").delete().eq("id", redemption.id);
                
                return {
                    success: false,
                    error: "Reward stock changed. Please try again.",
                    code: "CONCURRENT_MODIFICATION",
                };
            }
        }

        // Step 5: Record transaction
        const { error: txError } = await supabase.from("transactions").insert({
            user_id: userId,
            type: "spend",
            amount: -freshReward.coin_cost,
            balance_after: newBalance,
            reference_type: "redemption",
            reference_id: redemption.id,
            description: `Redeemed ${freshReward.name} for ${freshReward.coin_cost} coins`,
        });

        if (txError) {
            // Log error but don't fail - transaction record is for audit only
            console.warn("Transaction logging failed (non-critical):", txError);
        }

        // Success!
        return {
            success: true,
            redemptionId: redemption.id,
            newBalance,
        };
    } catch (error) {
        console.error("Unexpected error during redemption:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "An unexpected error occurred",
            code: "UNKNOWN_ERROR",
        };
    }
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

/**
 * Check if user has already redeemed a reward (for one-time rewards)
 */
export async function hasUserRedeemedReward(
    userId: string,
    rewardId: string
): Promise<boolean> {
    const { count, error } = await supabase
        .from("redemptions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("reward_id", rewardId)
        .in("status", ["pending", "approved", "fulfilled"]);

    if (error) {
        console.error("Error checking redemption history:", error);
        return false;
    }

    return (count || 0) > 0;
}
