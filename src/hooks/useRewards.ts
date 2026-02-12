/**
 * useRewards Hook
 * React Query hook for rewards with caching and filtering
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import {
    getAllRewards,
    getAffordableRewards,
    getRewardsByCategory,
    invalidateRewardsCache,
    type Reward,
} from "@/services";
import { supabase } from "@/integrations/supabase/client";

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
            const { data, error } = await supabase
                .from("redemptions")
                .insert({
                    reward_id: rewardId,
                    user_id: userId,
                    status: "pending",
                })
                .select()
                .single();

            if (error) throw error;
            return data;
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
        mutationFn: async (reward: Partial<Reward> & { id?: string }) => {
            const { data, error } = await supabase
                .from("rewards")
                .upsert({
                    id: reward.id,
                    name: reward.name,
                    description: reward.description,
                    coin_cost: reward.coin_cost,
                    category: reward.category,
                    image_url: reward.image_url,
                    stock_count: reward.stock_count,
                    is_popular: reward.is_popular,
                    is_enabled: reward.is_enabled ?? true,
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        },

        onSuccess: () => {
            invalidateRewardsCache();
            queryClient.invalidateQueries({ queryKey: REWARDS_QUERY_KEY });
        },
    });
}
