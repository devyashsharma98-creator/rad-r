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

// Pricing tiers - pre-calculated for O(1) lookup
const PRICING_TIERS: Record<string, { perMinute: number; coinRate: number }> = {
    PC: { perMinute: 1.0, coinRate: 1 },
    PS5: { perMinute: 1.5, coinRate: 1.5 },
    Xbox: { perMinute: 1.5, coinRate: 1.5 },
    VR: { perMinute: 2.5, coinRate: 2.0 },
};

// Active sessions cache
const activeSessions = new Map<string, Session>();
let timerInterval: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<(sessions: Session[]) => void>();

/**
 * Calculate bill with pre-computed rates - O(1)
 */
export function calculateBill(
    stationType: string,
    durationMinutes: number
): { bill: number; coins: number } {
    const tier = PRICING_TIERS[stationType] || PRICING_TIERS.PC;
    return {
        bill: Math.ceil(durationMinutes * tier.perMinute),
        coins: Math.floor(durationMinutes * tier.coinRate),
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
 * This is more efficient than having one interval per session
 */
function startGlobalTimer(): void {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        if (activeSessions.size === 0) {
            stopGlobalTimer();
            return;
        }

        // Notify all listeners with updated session data
        notifyListeners();
    }, 1000); // Update every second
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
 * Uses Observer pattern for real-time updates
 */
export function subscribeToSessions(
    callback: (sessions: Session[]) => void
): () => void {
    listeners.add(callback);

    // Immediately send current state
    callback(Array.from(activeSessions.values()));

    // Return unsubscribe function
    return () => {
        listeners.delete(callback);
        if (listeners.size === 0) {
            stopGlobalTimer();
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

    // Persist to database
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

    // Update station status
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

    const endedAt = new Date();
    const duration = getDurationMinutes(new Date(session.started_at), endedAt);
    const { bill, coins } = calculateBill(stationType, duration);

    const completedSession: Session = {
        ...session,
        ended_at: endedAt.toISOString(),
        coins_earned: coins,
        bill_amount: bill,
        status: "completed",
    };

    activeSessions.delete(sessionId);
    notifyListeners();

    // Persist to database
    await supabase
        .from("sessions")
        .update({
            ended_at: completedSession.ended_at,
            coins_earned: coins,
            bill_amount: bill,
            status: "completed",
        })
        .eq("id", sessionId);

    // Clear station status
    await supabase.from("stations").update({
        current_session_id: null
    }).eq("id", session.station_id);

    return completedSession;
}

/**
 * Get session by ID - O(1)
 */
export function getSessionById(id: string): Session | undefined {
    return activeSessions.get(id);
}

/**
 * Get all active sessions
 */
export function getActiveSessions(): Session[] {
    return Array.from(activeSessions.values());
}

/**
 * Get session count - O(1)
 */
export function getActiveSessionCount(): number {
    return activeSessions.size;
}
