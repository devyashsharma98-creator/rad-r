/**
 * useRewards Hook
 * React Query hook for rewards with caching and filtering
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import {
    getAllRewards,
    getAffordableRewards,
    invalidateRewardsCache,
    saveReward,
    type Reward,
} from "@/services";
import { redeemReward } from "@/services/redemptionService";

const REWARDS_QUERY_KEY = ["rewards"];

/**
 * Fetch all rewards
 */
export function useRewards() {
    return useQuery({
        queryKey: REWARDS_QUERY_KEY,
        queryFn: () => getAllRewards(),
        staleTime: 60000, // 1 minute
        refetchOnWindowFocus: true,
        retry: 0,
    });
}

/**
 * Get rewards filtered by category
 */
export function useRewardsByCategory(category: Reward["category"]) {
    const { data: rewards, ...rest } = useRewards();

    const filtered = useMemo(() => {
        if (!rewards) return [];
        return rewards.filter((r) => r.category === category);
    }, [rewards, category]);

    return { data: filtered, ...rest };
}

/**
 * Get affordable rewards based on user's coin balance
 */
export function useAffordableRewards(coinBalance: number) {
    const { data: rewards, ...rest } = useRewards();

    const affordable = useMemo(() => {
        if (!rewards) return [];
        return getAffordableRewards(coinBalance);
    }, [rewards, coinBalance]);

    return { data: affordable, ...rest };
}

/**
 * Get popular rewards
 */
export function usePopularRewards() {
    const { data: rewards, ...rest } = useRewards();

    const popular = useMemo(() => {
        if (!rewards) return [];
        return rewards.filter((r) => r.is_popular);
    }, [rewards]);

    return { data: popular, ...rest };
}

/**
 * Redeem a reward
 */
export function useRedeemReward() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            rewardId,
            userId,
        }: {
            rewardId: string;
            userId: string;
        }) => {
            const result = await redeemReward(rewardId, userId);
            if (result.success === false) {
                throw new Error(result.error);
            }
            return result;
        },

        onSuccess: () => {
            // Invalidate rewards to update stock
            invalidateRewardsCache();
            queryClient.invalidateQueries({ queryKey: REWARDS_QUERY_KEY });
        },
    });
}

/**
 * Admin: Add or update a reward
 */
export function useUpsertReward() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (reward: Partial<Reward> & { id?: string }) => saveReward(reward),

        onSuccess: () => {
            invalidateRewardsCache();
            queryClient.invalidateQueries({ queryKey: REWARDS_QUERY_KEY });
        },
    });
}
