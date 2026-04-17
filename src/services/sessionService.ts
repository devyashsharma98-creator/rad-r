/**
 * Session Service - Appwrite
 * Efficient session management with single timer for all sessions
 */

import { databases, client } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Session as AppSession, Profile } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

export interface Session {
    id: string;
    station_id: string;
    user_id: string;
    user_name?: string;
    started_at: string;
    ended_at?: string;
    paused_at?: string;
    coins_earned: number;
    bill_amount: number;
    status: "running" | "paused" | "completed";
}

const activeSessions = new Map<string, Session>();
let timerInterval: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<(sessions: Session[]) => void>();
let initialized = false;
let realtimeChannel: ReturnType<typeof client.subscribe> | null = null;

function initRealtimeSync(): void {
    if (realtimeChannel) return;

    realtimeChannel = client.subscribe(
        `databases.${DB_ID}.collections.${COLLECTIONS.sessions}.documents`,
        (payload) => {
            const eventType = payload.events[0] || '';
            const document = payload.payload as Record<string, unknown>;

            if (eventType.includes('create') || eventType.includes('update')) {
                const status = document.status as string;
                const id = document.$id as string;

                if (status === "running" || status === "paused") {
                    if (!activeSessions.has(id)) {
                        activeSessions.set(id, {
                            id,
                            station_id: document.station_id as string,
                            user_id: document.user_id as string,
                            started_at: document.started_at as string,
                            paused_at: document.paused_at as string | undefined,
                            coins_earned: (document.coins_earned as number) || 0,
                            bill_amount: Number(document.bill_amount) || 0,
                            status: status as "running" | "paused",
                        });
                        startGlobalTimer();
                    }
                } else if (status === "completed") {
                    activeSessions.delete(id);
                }
                notifyListeners();
            } else if (eventType.includes('delete')) {
                activeSessions.delete(document.$id as string);
                notifyListeners();
            }
        }
    );
}

export async function fetchActiveSessions(): Promise<Session[]> {
    const sessionsResult = await databases.listDocuments<AppSession>(DB_ID, COLLECTIONS.sessions, [
        Query.equal('status', ['running', 'paused']),
    ]);

    if (!sessionsResult.documents || sessionsResult.documents.length === 0) {
        activeSessions.clear();
        initialized = true;
        notifyListeners();
        return [];
    }

    const userIds = Array.from(new Set(sessionsResult.documents.map(s => s.user_id)));
    const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
        Query.equal('user_id', userIds),
    ]);

    activeSessions.clear();
    const sessions: Session[] = sessionsResult.documents.map(s => ({
        id: s.$id,
        station_id: s.station_id,
        user_id: s.user_id,
        user_name: profilesResult.documents?.find(p => p.user_id === s.user_id)?.display_name || 
                   profilesResult.documents?.find(p => p.user_id === s.user_id)?.username || "Gamer",
        started_at: s.started_at || '',
        paused_at: s.paused_at,
        coins_earned: s.coins_earned || 0,
        bill_amount: Number(s.bill_amount) || 0,
        status: s.status as "running" | "paused",
    }));

    sessions.forEach(s => activeSessions.set(s.id, s));
    
    if (activeSessions.size > 0) {
        startGlobalTimer();
    }
    
    initialized = true;
    notifyListeners();
    return sessions;
}

export function calculateBill(
    stationType: string,
    durationMinutes: number,
    hourlyRate: number = 60
): { bill: number; coins: number } {
    const perMinute = hourlyRate / 60;
    const coinRate = stationType === "VR" ? 2 : 1;
    
    return {
        bill: Math.ceil(durationMinutes * perMinute),
        coins: Math.floor(durationMinutes * coinRate),
    };
}

export function getDurationMinutes(startTime: Date, endTime: Date = new Date()): number {
    return Math.floor((endTime.getTime() - startTime.getTime()) / 60000);
}

function startGlobalTimer(): void {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        if (activeSessions.size === 0) {
            stopGlobalTimer();
            return;
        }
        notifyListeners();
    }, 1000);
}

function stopGlobalTimer(): void {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function notifyListeners(): void {
    const sessions = Array.from(activeSessions.values());
    listeners.forEach((listener) => listener(sessions));
}

export function subscribeToSessions(
    callback: (sessions: Session[]) => void
): () => void {
    listeners.add(callback);

    initRealtimeSync();

    if (!initialized) {
        fetchActiveSessions().catch(console.error);
    } else {
        callback(Array.from(activeSessions.values()));
    }

    return () => {
        listeners.delete(callback);
        if (listeners.size === 0) {
            stopGlobalTimer();
            if (realtimeChannel) {
                realtimeChannel();
                realtimeChannel = null;
            }
        }
    };
}

export async function startSession(
    stationId: string,
    userId: string,
    userName: string
): Promise<Session> {
    const session: Session = {
        id: crypto.randomUUID(),
        station_id: stationId,
        user_id: userId,
        user_name: userName,
        started_at: new Date().toISOString(),
        coins_earned: 0,
        bill_amount: 0,
        status: "running",
    };

    activeSessions.set(session.id, session);
    startGlobalTimer();
    notifyListeners();

    await databases.createDocument(DB_ID, COLLECTIONS.sessions, session.id, {
        station_id: stationId,
        user_id: userId,
        started_at: session.started_at,
        status: "running",
        coins_earned: 0,
        bill_amount: 0,
    });

    const stations = await databases.listDocuments(DB_ID, COLLECTIONS.stations, [
        Query.equal('$id', stationId),
        Query.limit(1),
    ]);
    
    if (stations.documents?.[0]) {
        await databases.updateDocument(DB_ID, COLLECTIONS.stations, stationId, {
            current_session_id: session.id
        });
    }

    return session;
}

export async function endSession(
    sessionId: string,
    stationType: string
): Promise<Session | null> {
    const session = activeSessions.get(sessionId);
    if (!session) return null;

    const stationsResult = await databases.listDocuments<{ hourly_rate: number }>(DB_ID, COLLECTIONS.stations, [
        Query.equal('$id', session.station_id),
        Query.limit(1),
    ]);
    
    const station = stationsResult.documents?.[0];
    const hourlyRate = Number(station?.hourly_rate) || 60;

    const endedAt = new Date();
    const duration = getDurationMinutes(new Date(session.started_at), endedAt);
    const { bill, coins } = calculateBill(stationType, duration, hourlyRate);

    const completedSession: Session = {
        ...session,
        ended_at: endedAt.toISOString(),
        coins_earned: coins,
        bill_amount: bill,
        status: "completed",
    };

    activeSessions.delete(sessionId);
    notifyListeners();

    await databases.updateDocument(DB_ID, COLLECTIONS.sessions, sessionId, {
        ended_at: completedSession.ended_at,
        coins_earned: coins,
        bill_amount: bill,
        status: "completed",
    });

    await databases.updateDocument(DB_ID, COLLECTIONS.stations, session.station_id, {
        current_session_id: null,
    });

    await databases.createDocument(DB_ID, COLLECTIONS.bills, 'unique()', {
        user_id: session.user_id,
        session_id: sessionId,
        amount: bill,
        status: "pending",
    });

    if (coins > 0) {
        const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
            Query.equal('user_id', session.user_id),
            Query.limit(1),
        ]);

        const profile = profilesResult.documents?.[0];
        const newBalance = (profile?.coin_balance || 0) + coins;

        if (profile) {
            await databases.updateDocument(DB_ID, COLLECTIONS.profiles, profile.$id, { coin_balance: newBalance });

            await databases.createDocument(DB_ID, COLLECTIONS.transactions, 'unique()', {
                user_id: session.user_id,
                type: "earn",
                amount: coins,
                balance_after: newBalance,
                reference_type: "session",
                reference_id: sessionId,
                description: `Earned ${coins} coins from ${duration} min session`,
            });
        }
    }

    return completedSession;
}

export function getSessionById(id: string): Session | undefined {
    return activeSessions.get(id);
}

export function getActiveSessions(): Session[] {
    return Array.from(activeSessions.values());
}

export function getActiveSessionCount(): number {
    return activeSessions.size;
}
