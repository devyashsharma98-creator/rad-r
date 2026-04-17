/**
 * Profile Service - Appwrite
 * Manages user profiles and roles
 */

import { databases, account } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Profile, UserRole, AdminUser } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

/**
 * Get all profiles with basic info
 */
export async function getAllProfiles(): Promise<Profile[]> {
    const result = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
        Query.orderAsc('display_name'),
    ]);
    return result.documents || [];
}

/**
 * Get profile by user ID
 */
export async function getProfileByUserId(userId: string): Promise<Profile | null> {
    try {
        const result = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
            Query.equal('user_id', userId),
            Query.limit(1),
        ]);
        return result.documents[0] || null;
    } catch {
        return null;
    }
}

/**
 * Get all users with roles and stats for admin dashboard
 */
export async function getAdminUsers(): Promise<AdminUser[]> {
    const profilesResult = await databases.listDocuments<Profile & { id: string }>(DB_ID, COLLECTIONS.profiles, [
        Query.orderDesc('created_at'),
    ]);

    const rolesResult = await databases.listDocuments<UserRole & { id: string }>(DB_ID, COLLECTIONS.user_roles);

    const redemptionsResult = await databases.listDocuments<{ user_id: string }>(DB_ID, COLLECTIONS.redemptions);

    return (profilesResult.documents || []).map(p => ({
        ...p,
        roles: (rolesResult.documents || []).filter(r => r.user_id === p.user_id) || [],
        redemption_count: (redemptionsResult.documents || []).filter(r => r.user_id === p.user_id).length || 0,
    } as AdminUser));
}

/**
 * Update display_name and avatar_url for a user
 */
export async function updateProfile(
    userId: string,
    updates: { display_name?: string; avatar_url?: string }
): Promise<void> {
    const profile = await getProfileByUserId(userId);
    if (!profile) throw new Error('Profile not found');

    await databases.updateDocument(DB_ID, COLLECTIONS.profiles, profile.$id, updates);
}

/**
 * Adjust user coins and record transaction
 */
export async function adjustCoins(
    userId: string,
    amount: number,
    reason: string
): Promise<number> {
    const profile = await getProfileByUserId(userId);
    if (!profile) throw new Error('Profile not found');

    const newBalance = Math.max(0, (profile.coin_balance || 0) + amount);

    await databases.updateDocument(DB_ID, COLLECTIONS.profiles, profile.$id, { coin_balance: newBalance });

    await databases.createDocument(DB_ID, COLLECTIONS.transactions, 'unique()', {
        user_id: userId,
        type: 'adjustment',
        amount: amount,
        balance_after: newBalance,
        reference_type: 'manual_adjustment',
        description: reason,
    });

    return newBalance;
}

/**
 * Create profile for a new user
 */
export async function createProfile(userId: string, data: Partial<Profile>): Promise<Profile> {
    return await databases.createDocument(DB_ID, COLLECTIONS.profiles, 'unique()', {
        user_id: userId,
        username: data.username || null,
        display_name: data.display_name || null,
        avatar_url: data.avatar_url || null,
        tier: data.tier || 'bronze',
        coin_balance: data.coin_balance || 50,
        total_xp: 0,
        total_playtime_minutes: 0,
    });
}

/**
 * Get or create profile for current user
 */
export async function getOrCreateProfile(): Promise<Profile> {
    const user = await account.get();
    let profile = await getProfileByUserId(user.$id);
    
    if (!profile) {
        profile = await createProfile(user.$id, {
            display_name: user.name || user.email?.split('@')[0] || 'Player',
        });
    }
    
    return profile;
}
