/**
 * Rewards Service - Appwrite
 * LRU cache for frequently accessed rewards + binary search for filtering
 */

import { databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Reward } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

class LRUCache<K, V> {
    private capacity: number;
    private cache = new Map<K, V>();

    constructor(capacity: number) {
        this.capacity = capacity;
    }

    get(key: K): V | undefined {
        if (!this.cache.has(key)) return undefined;
        const value = this.cache.get(key)!;
        this.cache.delete(key);
        this.cache.set(key, value);
        return value;
    }

    set(key: K, value: V): void {
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.capacity) {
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

const rewardCache = new LRUCache<string, Reward>(100);
let allRewardsSorted: Reward[] = [];
let cacheTimestamp = 0;
const CACHE_TTL = 60000;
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

export function getAffordableRewards(
    maxCoins: number,
    category?: Reward["category"]
): Reward[] {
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

    const affordable = allRewardsSorted.slice(0, left);

    if (category) {
        return affordable.filter((r) => r.category === category);
    }

    return affordable;
}

export function getRewardById(id: string): Reward | undefined {
    return rewardCache.get(id);
}

export async function getAllRewards(forceRefresh = false): Promise<Reward[]> {
    const now = Date.now();

    if (!forceRefresh && allRewardsSorted.length > 0 && now - cacheTimestamp < CACHE_TTL) {
        return allRewardsSorted;
    }

    const result = await withTimeout(
        databases.listDocuments<Reward>(DB_ID, COLLECTIONS.rewards, [
            Query.equal('is_enabled', true),
            Query.orderAsc('coin_cost'),
        ]),
        REWARDS_QUERY_TIMEOUT_MS,
        "Rewards query"
    );

    rewardCache.clear();
    allRewardsSorted = (result.documents || []).map((row) => {
        const reward: Reward = {
            id: row.$id,
            name: row.name,
            description: row.description || "",
            coin_cost: row.coin_cost,
            category: row.category as Reward["category"],
            image_url: row.image_url,
            stock_count: row.stock_count || -1,
            is_popular: row.is_popular || false,
            is_enabled: row.is_enabled ?? true,
        };
        rewardCache.set(reward.id, reward);
        return reward;
    });

    cacheTimestamp = now;
    return allRewardsSorted;
}

export async function getAllRewardsForAdmin(): Promise<Reward[]> {
    const result = await withTimeout(
        databases.listDocuments<Reward>(DB_ID, COLLECTIONS.rewards, [
            Query.orderAsc('coin_cost'),
        ]),
        REWARDS_QUERY_TIMEOUT_MS,
        "Rewards admin query"
    );

    return (result.documents || []).map((row) => ({
        id: row.$id,
        name: row.name,
        description: row.description || "",
        coin_cost: row.coin_cost,
        category: row.category as Reward["category"],
        image_url: row.image_url,
        stock_count: row.stock_count || -1,
        is_popular: row.is_popular || false,
        is_enabled: row.is_enabled ?? true,
    }));
}

export function getRewardsByCategory(category: Reward["category"]): Reward[] {
    return allRewardsSorted.filter((r) => r.category === category);
}

export function getPopularRewards(): Reward[] {
    return allRewardsSorted.filter((r) => r.is_popular);
}

export function invalidateRewardsCache(): void {
    rewardCache.clear();
    allRewardsSorted = [];
    cacheTimestamp = 0;
}

export async function saveReward(reward: Partial<Reward>): Promise<Reward> {
    const data = {
        name: reward.name,
        description: reward.description,
        category: reward.category,
        coin_cost: reward.coin_cost,
        stock_count: reward.stock_count ?? -1,
        is_popular: reward.is_popular ?? false,
        is_enabled: reward.is_enabled ?? true,
    };

    let result: Reward;
    if (reward.id) {
        result = await databases.updateDocument(DB_ID, COLLECTIONS.rewards, reward.id, data);
    } else {
        result = await databases.createDocument(DB_ID, COLLECTIONS.rewards, 'unique()', data);
    }

    invalidateRewardsCache();
    return { ...reward, id: result.$id } as Reward;
}

export async function deleteReward(id: string): Promise<void> {
    await databases.deleteDocument(DB_ID, COLLECTIONS.rewards, id);
    invalidateRewardsCache();
}

export async function toggleRewardStatus(id: string, enabled: boolean): Promise<void> {
    await databases.updateDocument(DB_ID, COLLECTIONS.rewards, id, { is_enabled: enabled });
    invalidateRewardsCache();
}