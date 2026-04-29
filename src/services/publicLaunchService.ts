import { ID, databases } from "@/integrations/appwrite/client";
import {
  APPWRITE_CONFIG,
  type EventSubscriber,
  type LaunchConfigEntry,
  type PreLaunchChallenge,
  type PreRegistration,
  type SocialShare,
  type SurveyResponse,
  type UserChallenge,
} from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const DB_ID = APPWRITE_CONFIG.DATABASE_ID;
const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const SIGNUP_BONUS_COINS = 100;
const REFERRAL_BONUS_COINS = 100;

function buildReferralCode() {
  return `RAD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function isMissingCollectionError(error: unknown, collectionId: string): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  return (
    error.message.includes(`Collection with the requested ID "${collectionId}" could not be found`) ||
    error.message.includes(`Collection with the requested ID '${collectionId}' could not be found`)
  );
}

function isMissingAttributeError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("Attribute not found");
}

export async function getLaunchSettings(): Promise<Record<string, string>> {
  try {
    const result = await databases.listDocuments<LaunchConfigEntry>(DB_ID, COLLECTIONS.launch_config);
    return (result.documents || []).reduce<Record<string, string>>((acc, entry) => {
      acc[entry.key] = entry.value;
      return acc;
    }, {});
  } catch (error) {
    if (isMissingCollectionError(error, COLLECTIONS.launch_config)) {
      return {};
    }

    throw error;
  }
}

export async function getPreRegistrationCount(): Promise<number> {
  try {
    const result = await databases.listDocuments(DB_ID, COLLECTIONS.pre_registrations, [Query.limit(1)]);
    return result.total;
  } catch (error) {
    if (isMissingCollectionError(error, COLLECTIONS.pre_registrations)) {
      return 0;
    }

    throw error;
  }
}

export async function findPreRegistrationByEmail(email: string): Promise<PreRegistration | null> {
  const result = await databases.listDocuments<PreRegistration>(DB_ID, COLLECTIONS.pre_registrations, [
    Query.equal("email", email),
    Query.limit(1),
  ]);
  return result.documents[0] || null;
}

export async function createPreRegistration(input: {
  name: string;
  email: string;
  phone?: string;
  referralCode?: string;
  source?: string;
}): Promise<PreRegistration> {
  const existing = await findPreRegistrationByEmail(input.email);
  if (existing) {
    return existing;
  }

  const total = await getPreRegistrationCount();
  const referralCode = buildReferralCode();
  let referredBy: string | null = null;

  if (input.referralCode) {
    const referringUser = await findPreRegistrationByReferralCode(input.referralCode);
    if (referringUser) {
      referredBy = referringUser.referral_code;
      await databases.updateDocument(DB_ID, COLLECTIONS.pre_registrations, referringUser.$id, {
        referral_count: (referringUser.referral_count || 0) + 1,
        bonus_coins: (referringUser.bonus_coins || 0) + REFERRAL_BONUS_COINS,
        total_coins_earned: (referringUser.total_coins_earned || 0) + REFERRAL_BONUS_COINS,
        updated_at: new Date().toISOString(),
      });
    }
  }

  return databases.createDocument<PreRegistration>(DB_ID, COLLECTIONS.pre_registrations, ID.unique(), {
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    referred_by: referredBy,
    status: "registered",
    position: total + 1,
    referral_code: referralCode,
    referral_count: 0,
    bonus_coins: SIGNUP_BONUS_COINS,
    social_shares: 0,
    challenge_count: 0,
    total_coins_earned: SIGNUP_BONUS_COINS,
    source: input.source || "web",
  });
}

export async function findPreRegistrationByReferralCode(referralCode: string): Promise<PreRegistration | null> {
  const result = await databases.listDocuments<PreRegistration>(DB_ID, COLLECTIONS.pre_registrations, [
    Query.equal("referral_code", referralCode),
    Query.limit(1),
  ]);
  return result.documents[0] || null;
}

export async function listTopReferrers(limit = 10): Promise<PreRegistration[]> {
  const result = await databases.listDocuments<PreRegistration>(DB_ID, COLLECTIONS.pre_registrations, [
    Query.orderDesc("referral_count"),
    Query.limit(limit),
  ]);
  return result.documents || [];
}

export async function listActivePreLaunchChallenges(): Promise<PreLaunchChallenge[]> {
  try {
    const result = await databases.listDocuments<PreLaunchChallenge>(DB_ID, COLLECTIONS.pre_launch_challenges, [
      Query.equal("is_active", true),
      Query.orderAsc("sort_order"),
    ]);
    return result.documents || [];
  } catch (error) {
    if (isMissingCollectionError(error, COLLECTIONS.pre_launch_challenges)) {
      return [];
    }

    throw error;
  }
}

export async function listUserChallenges(userId: string): Promise<UserChallenge[]> {
  try {
    const result = await databases.listDocuments<UserChallenge>(DB_ID, COLLECTIONS.user_challenges, [
      Query.equal("user_id", userId),
    ]);
    return result.documents || [];
  } catch (error) {
    if (isMissingCollectionError(error, COLLECTIONS.user_challenges)) {
      return [];
    }

    throw error;
  }
}

export async function upsertUserChallenge(input: {
  userId: string;
  challengeId: string;
  progress: number;
  target: number;
  completed?: boolean;
}): Promise<UserChallenge> {
  const existing = await databases.listDocuments<UserChallenge>(DB_ID, COLLECTIONS.user_challenges, [
    Query.equal("user_id", input.userId),
    Query.equal("challenge_id", input.challengeId),
    Query.limit(1),
  ]);

  if (existing.documents[0]) {
    return databases.updateDocument<UserChallenge>(DB_ID, COLLECTIONS.user_challenges, existing.documents[0].$id, {
      progress: input.progress,
      target: input.target,
      completed: input.completed ?? existing.documents[0].completed ?? false,
      completed_at: input.completed ? new Date().toISOString() : existing.documents[0].completed_at,
      updated_at: new Date().toISOString(),
    });
  }

  return databases.createDocument<UserChallenge>(DB_ID, COLLECTIONS.user_challenges, ID.unique(), {
    user_id: input.userId,
    challenge_id: input.challengeId,
    progress: input.progress,
    target: input.target,
    completed: input.completed ?? false,
    completed_at: input.completed ? new Date().toISOString() : null,
    reward_claimed: false,
  });
}

export async function recordSocialShare(input: {
  userId: string;
  platform: string;
  sharedUrl: string;
  referrerCode?: string;
}): Promise<SocialShare> {
  const registration = await databases.getDocument<PreRegistration>(DB_ID, COLLECTIONS.pre_registrations, input.userId);
  await databases.updateDocument(DB_ID, COLLECTIONS.pre_registrations, input.userId, {
    social_shares: (registration.social_shares || 0) + 1,
    updated_at: new Date().toISOString(),
  });

  return databases.createDocument<SocialShare>(DB_ID, COLLECTIONS.social_shares, ID.unique(), {
    user_id: input.userId,
    platform: input.platform,
    shared_url: input.sharedUrl,
    referrer_code: input.referrerCode || null,
    conversions: 0,
    clicked: false,
  });
}

export async function subscribeToEventList(email: string, eventName: string, source: string): Promise<EventSubscriber> {
  const existing = await databases.listDocuments<EventSubscriber>(DB_ID, COLLECTIONS.event_subscribers, [
    Query.equal("email", email),
    Query.equal("event_name", eventName),
    Query.limit(1),
  ]);

  if (existing.documents[0]) {
    throw new Error("You're already on the list!");
  }

  return databases.createDocument<EventSubscriber>(DB_ID, COLLECTIONS.event_subscribers, ID.unique(), {
    email,
    event_name: eventName,
    source,
  });
}

export async function createSurveyResponse(input: {
  email: string;
  coffeePreference: string;
  coffeeStyles: string;
  playstationGenres: string;
  cafeGames: string;
  djInterest: string;
  source: string;
}): Promise<SurveyResponse> {
  try {
    return await databases.createDocument<SurveyResponse>(DB_ID, COLLECTIONS.survey_responses, ID.unique(), {
      email: input.email.trim(),
      coffee_preference: input.coffeePreference,
      coffee_styles: input.coffeeStyles,
      playstation_genres: input.playstationGenres,
      cafe_games: input.cafeGames,
      dj_interest: input.djInterest,
      answers_json: JSON.stringify({
        coffee_preference: input.coffeePreference,
        coffee_styles: input.coffeeStyles,
        playstation_genres: input.playstationGenres,
        cafe_games: input.cafeGames,
        dj_interest: input.djInterest,
      }),
      source: input.source,
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    if (isMissingCollectionError(error, COLLECTIONS.survey_responses)) {
      throw new Error(
        "Survey storage is not set up yet. Create the 'survey_responses' collection in Appwrite, then run the schema sync."
      );
    }

    if (isMissingAttributeError(error)) {
      throw new Error(
        "Survey storage is partially set up. Run the Appwrite schema sync so the survey response fields are created."
      );
    }

    throw error;
  }
}
