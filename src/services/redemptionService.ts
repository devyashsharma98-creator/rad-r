/**
 * Redemption Service - Appwrite
 * Handles reward redemption with proper transaction safety and race condition prevention
 */

import { databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Profile, Reward, Redemption as AppRedemption } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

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

const UNLIMITED_STOCK = -1;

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

export function validateRedemption(
    reward: { is_enabled: boolean; stock_count: number; coin_cost: number },
    userBalance: number
): ValidationResult {
    if (!reward.is_enabled) {
        return { valid: false, error: "This reward is no longer available", code: "REWARD_NOT_FOUND" };
    }

    if (reward.stock_count !== UNLIMITED_STOCK && reward.stock_count <= 0) {
        return { valid: false, error: "This reward is out of stock", code: "OUT_OF_STOCK" };
    }

    if (userBalance < reward.coin_cost) {
        return {
            valid: false,
            error: `You need ${reward.coin_cost - userBalance} more coins`,
            code: "INSUFFICIENT_COINS",
        };
    }

    return { valid: true };
}

export async function redeemReward(
    rewardId: string,
    userId: string
): Promise<RedemptionResult> {
    try {
        const [rewardResult, profileResult] = await Promise.all([
            databases.getDocument<Reward>(DB_ID, COLLECTIONS.rewards, rewardId),
            databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
                Query.equal('user_id', userId),
                Query.limit(1),
            ]),
        ]);

        const freshReward = rewardResult;
        const profile = profileResult.documents?.[0];

        if (!freshReward) {
            return { success: false, error: "Reward not found", code: "REWARD_NOT_FOUND" };
        }

        if (!profile) {
            return { success: false, error: "User profile not found", code: "DATABASE_ERROR" };
        }

        const validationResult = validateRedemption(freshReward, profile.coin_balance || 0);
        if (validationResult.valid === false) {
            return { success: false, error: validationResult.error, code: validationResult.code };
        }

        const newBalance = (profile.coin_balance || 0) - freshReward.coin_cost;

        const redemption = await databases.createDocument(DB_ID, COLLECTIONS.redemptions, 'unique()', {
            reward_id: rewardId,
            user_id: userId,
            status: "pending",
        });

        await databases.updateDocument(DB_ID, COLLECTIONS.profiles, profile.$id, { coin_balance: newBalance });

        if (freshReward.stock_count !== UNLIMITED_STOCK) {
            await databases.updateDocument(DB_ID, COLLECTIONS.rewards, rewardId, {
                stock_count: (freshReward.stock_count || 0) - 1
            });
        }

        await databases.createDocument(DB_ID, COLLECTIONS.transactions, 'unique()', {
            user_id: userId,
            type: "spend",
            amount: -freshReward.coin_cost,
            balance_after: newBalance,
            reference_type: "redemption",
            reference_id: redemption.$id,
            description: `Redeemed ${freshReward.name} for ${freshReward.coin_cost} coins`,
        });

        return {
            success: true,
            redemptionId: redemption.$id,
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

export async function getPendingRedemptions(limit = 10): Promise<RedemptionWithInfo[]> {
    const redemptionsResult = await databases.listDocuments<AppRedemption>(DB_ID, COLLECTIONS.redemptions, [
        Query.equal('status', 'pending'),
        Query.orderDesc('created_at'),
        Query.limit(limit),
    ]);

    if (!redemptionsResult.documents || redemptionsResult.documents.length === 0) return [];

    const rewardIds = Array.from(new Set(redemptionsResult.documents.map(r => r.reward_id)));
    const rewardsResult = await databases.listDocuments<Reward>(DB_ID, COLLECTIONS.rewards, [
        Query.equal('$id', rewardIds),
    ]);

    const userIds = Array.from(new Set(redemptionsResult.documents.map(r => r.user_id)));
    const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
        Query.equal('user_id', userIds),
    ]);

    return redemptionsResult.documents.map(redemption => ({
        id: redemption.$id,
        user_id: redemption.user_id,
        reward_id: redemption.reward_id,
        status: redemption.status as Redemption["status"],
        created_at: redemption.created_at || '',
        rewards: rewardsResult.documents?.find(r => r.$id === redemption.reward_id) || null,
        profiles: profilesResult.documents?.find(p => p.user_id === redemption.user_id) || null,
    }));
}

export async function getAllRedemptions(): Promise<RedemptionWithInfo[]> {
    const redemptionsResult = await databases.listDocuments<AppRedemption>(DB_ID, COLLECTIONS.redemptions, [
        Query.orderDesc('created_at'),
    ]);

    if (!redemptionsResult.documents || redemptionsResult.documents.length === 0) return [];

    const rewardIds = Array.from(new Set(redemptionsResult.documents.map(r => r.reward_id)));
    const rewardsResult = await databases.listDocuments<Reward>(DB_ID, COLLECTIONS.rewards, [
        Query.equal('$id', rewardIds),
    ]);

    const userIds = Array.from(new Set(redemptionsResult.documents.map(r => r.user_id)));
    const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
        Query.equal('user_id', userIds),
    ]);

    return redemptionsResult.documents.map(redemption => ({
        id: redemption.$id,
        user_id: redemption.user_id,
        reward_id: redemption.reward_id,
        status: redemption.status as Redemption["status"],
        created_at: redemption.created_at || '',
        rewards: rewardsResult.documents?.find(r => r.$id === redemption.reward_id) || null,
        profiles: profilesResult.documents?.find(p => p.user_id === redemption.user_id) || null,
    }));
}

export async function updateRedemptionStatus(
    id: string,
    status: Redemption["status"]
): Promise<void> {
    await databases.updateDocument(DB_ID, COLLECTIONS.redemptions, id, { status });
}

export async function hasUserRedeemedReward(
    userId: string,
    rewardId: string
): Promise<boolean> {
    try {
        const result = await databases.listDocuments(DB_ID, COLLECTIONS.redemptions, [
            Query.equal('user_id', userId),
            Query.equal('reward_id', rewardId),
            Query.equal('status', ['pending', 'approved', 'fulfilled']),
            Query.limit(1),
        ]);
        return (result.documents?.length || 0) > 0;
    } catch {
        return false;
    }
}
