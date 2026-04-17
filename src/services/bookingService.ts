import { ID, client, databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, type Booking, type Profile } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const DB_ID = APPWRITE_CONFIG.DATABASE_ID;
const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;

export interface UpcomingBooking extends Booking {
  profile_name: string;
}

export async function createBooking(input: {
  userId: string;
  stationType: string;
  playerCount: number;
  bookingDate: string;
  startTime: string;
  durationMinutes?: number;
}): Promise<Booking> {
  return databases.createDocument<Booking>(DB_ID, COLLECTIONS.bookings, ID.unique(), {
    user_id: input.userId,
    station_type: input.stationType,
    player_count: input.playerCount,
    booking_date: input.bookingDate,
    start_time: input.startTime,
    duration_minutes: input.durationMinutes ?? 60,
    status: "pending",
  });
}

export async function listUpcomingBookings(limit = 10): Promise<UpcomingBooking[]> {
  const today = new Date().toISOString().split("T")[0];
  const bookingsResult = await databases.listDocuments<Booking>(DB_ID, COLLECTIONS.bookings, [
    Query.greaterThanEqual("booking_date", today),
    Query.equal("status", "pending"),
    Query.orderAsc("booking_date"),
    Query.orderAsc("start_time"),
    Query.limit(limit),
  ]);

  const bookings = bookingsResult.documents || [];
  if (bookings.length === 0) {
    return [];
  }

  const userIds = Array.from(new Set(bookings.map((booking) => booking.user_id).filter(Boolean))) as string[];
  const profilesResult = userIds.length
    ? await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [Query.equal("user_id", userIds)])
    : { documents: [] as Profile[] };

  return bookings.map((booking) => {
    const profile = profilesResult.documents.find((candidate) => candidate.user_id === booking.user_id);
    return {
      ...booking,
      profile_name: profile?.display_name || profile?.username || "Guest",
    };
  });
}

export function subscribeToBookings(callback: () => void) {
  return client.subscribe(
    `databases.${DB_ID}.collections.${COLLECTIONS.bookings}.documents`,
    () => callback()
  );
}
