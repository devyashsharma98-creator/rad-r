/**
 * Rewards Service
 * LRU cache for frequently accessed rewards + binary search for filtering
 */

import { supabase } from "@/integrations/supabase/client";

export interface Reward {
    id: string;
    name: string;
    description: string;
    coin_cost: number;
    category: "snacks" | "drinks" | "playtime" | "merch";
    image_url?: string;
    stock_count: number;
    is_popular: boolean;
    is_enabled: boolean;
}

// LRU Cache implementation
class LRUCache<K, V> {
    private capacity: number;
    private cache = new Map<K, V>();

    constructor(capacity: number) {
        this.capacity = capacity;
    }

    get(key: K): V | undefined {
        if (!this.cache.has(key)) return undefined;

        // Move to end (most recently used)
        const value = this.cache.get(key)!;
        this.cache.delete(key);
        this.cache.set(key, value);
        return value;
    }

    set(key: K, value: V): void {
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.capacity) {
            // Delete oldest (first) entry
            const firstKey = this.cache.keys().next().value;
            if (firstKey !== undefined) {
                this.cache.delete(firstKey);
            }
        }
        this.cache.set(key, value);
    }

    clear(): void {
        this.cache.clear();
    }

    values(): V[] {
        return Array.from(this.cache.values());
    }
}

// Cache instances
const rewardCache = new LRUCache<string, Reward>(100);
let allRewardsSorted: Reward[] = [];
let cacheTimestamp = 0;
const CACHE_TTL = 60000; // 1 minute
const REWARDS_QUERY_TIMEOUT_MS = 8000;

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(() => {
            reject(new Error(`${label} timed out after ${timeoutMs}ms`));
        }, timeoutMs);
    });

    try {
        return await Promise.race([promise, timeoutPromise]);
    } finally {
        if (timeoutHandle) clearTimeout(timeoutHandle);
    }
}

/**
 * Binary search for rewards by coin cost threshold
 * Returns index of first reward >= minCost in sorted array
 * Time complexity: O(log n)
 */
function binarySearchByCost(rewards: Reward[], minCost: number): number {
    let left = 0;
    let right = rewards.length;

    while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (rewards[mid].coin_cost < minCost) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }

    return left;
}

/**
 * Get rewards affordable with given coins using binary search
 * Time complexity: O(log n) for search + O(k) for results where k = number of affordable items
 */
export function getAffordableRewards(
    maxCoins: number,
    category?: Reward["category"]
): Reward[] {
    // Find upper bound using binary search
    let left = 0;
    let right = allRewardsSorted.length;

    while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (allRewardsSorted[mid].coin_cost <= maxCoins) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }

    // All items from 0 to left-1 are affordable
    const affordable = allRewardsSorted.slice(0, left);

    if (category) {
        return affordable.filter((r) => r.category === category);
    }

    return affordable;
}

/**
 * Get reward by ID with LRU cache - O(1) average
 */
export function getRewardById(id: string): Reward | undefined {
    return rewardCache.get(id);
}

/**
 * Fetch all rewards with caching
 */
export async function getAllRewards(forceRefresh = false): Promise<Reward[]> {
    const now = Date.now();

    if (!forceRefresh && allRewardsSorted.length > 0 && now - cacheTimestamp < CACHE_TTL) {
        return allRewardsSorted;
    }

    const { data, error } = await withTimeout(
        supabase
            .from("rewards")
            .select("*")
            .eq("is_enabled", true)
            .order("coin_cost", { ascending: true }),
        REWARDS_QUERY_TIMEOUT_MS,
        "Rewards query"
    );

    if (error) throw error;

    // Map to Reward type and populate caches
    rewardCache.clear();
    allRewardsSorted = (data || []).map((row) => {
        const reward: Reward = {
            id: row.id,
            name: row.name,
            description: row.description || "",
            coin_cost: row.coin_cost,
            category: row.category as Reward["category"],
            image_url: row.image_url,
            stock_count: row.stock_count,
            is_popular: row.is_popular || false,
            is_enabled: row.is_enabled,
        };
        rewardCache.set(reward.id, reward);
        return reward;
    });

    cacheTimestamp = now;
    return allRewardsSorted;
}

/**
 * Admin/staff: Fetch all rewards (including disabled) for management UI.
 * This intentionally does NOT touch the public/customer reward caches.
 */
export async function getAllRewardsForAdmin(): Promise<Reward[]> {
    const { data, error } = await withTimeout(
        supabase
            .from("rewards")
            .select("*")
            .order("coin_cost", { ascending: true }),
        REWARDS_QUERY_TIMEOUT_MS,
        "Rewards admin query"
    );

    if (error) throw error;

    return (data || []).map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description || "",
        coin_cost: row.coin_cost,
        category: row.category as Reward["category"],
        image_url: row.image_url,
        stock_count: row.stock_count,
        is_popular: row.is_popular || false,
        is_enabled: row.is_enabled,
    }));
}

/**
 * Get rewards by category - uses pre-sorted array
 */
export function getRewardsByCategory(category: Reward["category"]): Reward[] {
    return allRewardsSorted.filter((r) => r.category === category);
}

/**
 * Get popular rewards
 */
export function getPopularRewards(): Reward[] {
    return allRewardsSorted.filter((r) => r.is_popular);
}

/**
 * Invalidate cache
 */
export function invalidateRewardsCache(): void {
    rewardCache.clear();
    allRewardsSorted = [];
    cacheTimestamp = 0;
}

/**
 * Save or update a reward
 */
export async function saveReward(reward: Partial<Reward>): Promise<Reward> {
    const { data, error } = await supabase
        .from("rewards")
        .upsert({
            id: reward.id || undefined,
            name: reward.name,
            description: reward.description,
            category: reward.category,
            coin_cost: reward.coin_cost,
            stock_count: reward.stock_count,
            is_popular: reward.is_popular,
            is_enabled: reward.is_enabled,
        })
        .select()
        .single();

    if (error) throw error;
    invalidateRewardsCache();
    return data as Reward;
}

/**
 * Delete a reward
 */
export async function deleteReward(id: string): Promise<void> {
    const { error } = await supabase
        .from("rewards")
        .delete()
        .eq("id", id);

    if (error) throw error;
    invalidateRewardsCache();
}

/**
 * Toggle reward status
 */
export async function toggleRewardStatus(id: string, enabled: boolean): Promise<void> {
    const { error } = await supabase
        .from("rewards")
        .update({ is_enabled: enabled })
        .eq("id", id);

    if (error) throw error;
    invalidateRewardsCache();
}
