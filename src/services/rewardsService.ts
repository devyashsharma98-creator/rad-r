/**
 * Rewards Service
 * LRU cache for frequently accessed rewards + binary search for filtering
 */

import { supabase } from "@/integrations/supabase/client";

export interface Reward {
    id: string;
    name: string;
    description: string;
    coinCost: number;
    category: "SNACKS" | "DRINKS" | "PLAYTIME" | "MERCH";
    imageUrl?: string;
    stock: number;
    isPopular: boolean;
    isEnabled: boolean;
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
        if (rewards[mid].coinCost < minCost) {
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
        if (allRewardsSorted[mid].coinCost <= maxCoins) {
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

    const { data, error } = await supabase
        .from("rewards")
        .select("*")
        .eq("is_enabled", true)
        .order("coin_cost", { ascending: true });

    if (error) throw error;

    // Map to Reward type and populate caches
    rewardCache.clear();
    allRewardsSorted = (data || []).map((row) => {
        const reward: Reward = {
            id: row.id,
            name: row.name,
            description: row.description || "",
            coinCost: row.coin_cost,
            category: row.category as Reward["category"],
            imageUrl: row.image_url,
            stock: row.stock,
            isPopular: row.is_popular || false,
            isEnabled: row.is_enabled,
        };
        rewardCache.set(reward.id, reward);
        return reward;
    });

    cacheTimestamp = now;
    return allRewardsSorted;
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
    return allRewardsSorted.filter((r) => r.isPopular);
}

/**
 * Invalidate cache
 */
export function invalidateRewardsCache(): void {
    rewardCache.clear();
    allRewardsSorted = [];
    cacheTimestamp = 0;
}
