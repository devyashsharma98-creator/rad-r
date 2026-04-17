import { Query } from "appwrite";
import { ID, client, databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, type CoinPurchase, type Profile } from "@/integrations/appwrite/types";

const DB_ID = APPWRITE_CONFIG.DATABASE_ID;
const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;

export interface PendingCoinPurchase extends CoinPurchase {
  profile_name: string;
}

export async function createCoinPurchase(input: {
  userId: string;
  amount: number;
  coinsToAdd: number;
  paymentMethod: string;
  paymentReference?: string;
}): Promise<CoinPurchase> {
  return databases.createDocument<CoinPurchase>(DB_ID, COLLECTIONS.coin_purchases, ID.unique(), {
    user_id: input.userId,
    amount: input.amount,
    coins_to_add: input.coinsToAdd,
    payment_method: input.paymentMethod,
    payment_reference: input.paymentReference || null,
    status: "pending",
  });
}

export async function listPendingCoinPurchases(limit = 10): Promise<PendingCoinPurchase[]> {
  const purchasesResult = await databases.listDocuments<CoinPurchase>(DB_ID, COLLECTIONS.coin_purchases, [
    Query.equal("status", "pending"),
    Query.orderAsc("created_at"),
    Query.limit(limit),
  ]);

  const purchases = purchasesResult.documents || [];
  if (purchases.length === 0) {
    return [];
  }

  const userIds = Array.from(new Set(purchases.map((purchase) => purchase.user_id)));
  const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
    Query.equal("user_id", userIds),
  ]);

  return purchases.map((purchase) => {
    const profile = profilesResult.documents.find((candidate) => candidate.user_id === purchase.user_id);
    return {
      ...purchase,
      profile_name: profile?.display_name || profile?.username || "Guest",
    };
  });
}

export async function approveCoinPurchase(purchaseId: string, approverId: string): Promise<void> {
  const purchase = await databases.getDocument<CoinPurchase>(DB_ID, COLLECTIONS.coin_purchases, purchaseId);

  if (purchase.status !== "pending") {
    throw new Error("This purchase has already been processed.");
  }

  const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
    Query.equal("user_id", purchase.user_id),
    Query.limit(1),
  ]);

  const profile = profilesResult.documents[0];
  if (!profile) {
    throw new Error("Profile not found for this purchase.");
  }

  const newBalance = (profile.coin_balance || 0) + purchase.coins_to_add;

  await databases.updateDocument(DB_ID, COLLECTIONS.coin_purchases, purchase.$id, {
    status: "approved",
    approved_by: approverId,
    approved_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  await databases.updateDocument(DB_ID, COLLECTIONS.profiles, profile.$id, {
    coin_balance: newBalance,
    updated_at: new Date().toISOString(),
  });

  await databases.createDocument(DB_ID, COLLECTIONS.transactions, ID.unique(), {
    user_id: purchase.user_id,
    type: "bonus",
    amount: purchase.coins_to_add,
    balance_after: newBalance,
    reference_type: "coin_purchase",
    reference_id: purchase.$id,
    description: `Approved ${purchase.coins_to_add} coins purchase`,
    created_by: approverId,
  });
}

export function subscribeToCoinPurchases(callback: (purchase: CoinPurchase) => void) {
  return client.subscribe<CoinPurchase>(
    `databases.${DB_ID}.collections.${COLLECTIONS.coin_purchases}.documents`,
    (payload) => callback(payload.payload)
  );
}
