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

    if (!initialized) {
        fetchActiveSessions().catch(console.error);
    } else {
        callback(Array.from(activeSessions.values()));
    }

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