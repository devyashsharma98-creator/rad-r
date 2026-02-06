/**
 * Session Service
 * Efficient session management with single timer for all sessions
 */

import { supabase } from "@/integrations/supabase/client";

export interface Session {
    id: string;
    station_id: string;
    user_id: string;
    user_name?: string; // Derived from profile if needed
    started_at: string;
    ended_at?: string;
    paused_at?: string;
    coins_earned: number;
    bill_amount: number;
    status: "running" | "paused" | "completed";
}

// Active sessions cache
const activeSessions = new Map<string, Session>();
let timerInterval: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<(sessions: Session[]) => void>();
let initialized = false;
let realtimeChannel: ReturnType<typeof supabase.channel> | null = null;

/**
 * Initialize Supabase Realtime subscription for sessions
 * Syncs local cache when sessions change from other tabs/devices
 */
function initRealtimeSync(): void {
    if (realtimeChannel) return;

    realtimeChannel = supabase
        .channel("sessions-realtime")
        .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "sessions" },
            (payload) => {
                const record = payload.new as Record<string, unknown> | null;
                const oldRecord = payload.old as Record<string, unknown> | null;

                if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
                    if (record) {
                        const status = record.status as string;
                        const id = record.id as string;

                        if (status === "running" || status === "paused") {
                            // Add or update in cache (only if we don't already have it from optimistic update)
                            if (!activeSessions.has(id)) {
                                activeSessions.set(id, {
                                    id,
                                    station_id: record.station_id as string,
                                    user_id: record.user_id as string,
                                    started_at: record.started_at as string,
                                    paused_at: record.paused_at as string | undefined,
                                    coins_earned: (record.coins_earned as number) || 0,
                                    bill_amount: Number(record.bill_amount) || 0,
                                    status: status as "running" | "paused",
                                });
                                startGlobalTimer();
                            }
                        } else if (status === "completed") {
                            activeSessions.delete(id);
                        }
                        notifyListeners();
                    }
                } else if (payload.eventType === "DELETE" && oldRecord) {
                    activeSessions.delete(oldRecord.id as string);
                    notifyListeners();
                }
            }
        )
        .subscribe();
}

/**
 * Fetch all running/paused sessions from DB to initialize local state (Manual Join)
 */
export async function fetchActiveSessions(): Promise<Session[]> {
    // 1. Fetch sessions
    const { data: sessionsData, error: sError } = await supabase
        .from("sessions")
        .select("*")
        .in("status", ["running", "paused"]);

    if (sError) throw sError;
    if (!sessionsData || sessionsData.length === 0) {
        activeSessions.clear();
        initialized = true;
        notifyListeners();
        return [];
    }

    // 2. Fetch profiles
    const userIds = Array.from(new Set(sessionsData.map(s => s.user_id)));
    const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

    if (pError) throw pError;

    activeSessions.clear();
    const sessions: Session[] = sessionsData.map(s => ({
        id: s.id,
        station_id: s.station_id,
        user_id: s.user_id,
        user_name: profiles?.find(p => p.user_id === s.user_id)?.display_name || 
                   profiles?.find(p => p.user_id === s.user_id)?.username || "Gamer",
        started_at: s.started_at,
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

/**
 * Calculate bill using station's hourly rate
 */
export function calculateBill(
    stationType: string,
    durationMinutes: number,
    hourlyRate: number = 60
): { bill: number; coins: number } {
    const perMinute = hourlyRate / 60;
    // Base coin rate is usually 1 coin per minute, can be adjusted by station type
    const coinRate = stationType === "VR" ? 2 : 1;
    
    return {
        bill: Math.ceil(durationMinutes * perMinute),
        coins: Math.floor(durationMinutes * coinRate),
    };
}

/**
 * Calculate duration in minutes
 */
export function getDurationMinutes(startTime: Date, endTime: Date = new Date()): number {
    return Math.floor((endTime.getTime() - startTime.getTime()) / 60000);
}

/**
 * Start session timer - single interval for all sessions
 */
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

/**
 * Subscribe to session updates
 */
export function subscribeToSessions(
    callback: (sessions: Session[]) => void
): () => void {
    listeners.add(callback);

    // Start realtime sync on first subscriber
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
            // Clean up realtime when no listeners
            if (realtimeChannel) {
                supabase.removeChannel(realtimeChannel);
                realtimeChannel = null;
            }
        }
    };
}

/**
 * Start a new session
 */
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

    const { error } = await supabase.from("sessions").insert({
        id: session.id,
        station_id: stationId,
        user_id: userId,
        started_at: session.started_at,
        status: "running",
    });

    if (error) {
        activeSessions.delete(session.id);
        throw error;
    }

    await supabase.from("stations").update({
        current_session_id: session.id
    }).eq("id", stationId);

    return session;
}

/**
 * End a session
 */
export async function endSession(
    sessionId: string,
    stationType: string
): Promise<Session | null> {
    const session = activeSessions.get(sessionId);
    if (!session) return null;

    // Fetch station rate
    const { data: station } = await supabase
        .from("stations")
        .select("hourly_rate")
        .eq("id", session.station_id)
        .single();

    const endedAt = new Date();
    const duration = getDurationMinutes(new Date(session.started_at), endedAt);
    const { bill, coins } = calculateBill(stationType, duration, Number(station?.hourly_rate) || 60);

    const completedSession: Session = {
        ...session,
        ended_at: endedAt.toISOString(),
        coins_earned: coins,
        bill_amount: bill,
        status: "completed",
    };

    activeSessions.delete(sessionId);
    notifyListeners();

    await supabase
        .from("sessions")
        .update({
            ended_at: completedSession.ended_at,
            coins_earned: coins,
            bill_amount: bill,
            status: "completed",
        })
        .eq("id", sessionId);

    await supabase.from("stations").update({
        current_session_id: null
    }).eq("id", session.station_id);

    // Create bill record for the billing page
    await supabase.from("bills").insert({
        user_id: session.user_id,
        session_id: sessionId,
        amount: bill,
        status: "pending",
    });

    // Award coins to user profile
    if (coins > 0) {
        const { data: profile } = await supabase
            .from("profiles")
            .select("coin_balance")
            .eq("user_id", session.user_id)
            .single();

        const newBalance = (profile?.coin_balance || 0) + coins;

        await supabase
            .from("profiles")
            .update({ coin_balance: newBalance })
            .eq("user_id", session.user_id);

        // Record the transaction
        await supabase.from("transactions").insert({
            user_id: session.user_id,
            type: "earn",
            amount: coins,
            balance_after: newBalance,
            reference_type: "session",
            reference_id: sessionId,
            description: `Earned ${coins} coins from ${duration} min session`,
        });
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