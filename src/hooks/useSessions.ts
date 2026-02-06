/**
 * useSessions Hook
 * React hook for session management with real-time updates
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import {
    subscribeToSessions,
    startSession as startSessionService,
    endSession as endSessionService,
    calculateBill,
    getDurationMinutes,
    type Session,
} from "@/services";

/**
 * Subscribe to active sessions with real-time updates
 */
export function useSessions() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);

        const unsubscribe = subscribeToSessions((updatedSessions) => {
            setSessions(updatedSessions);
            setIsLoading(false);
        });

        return unsubscribe;
    }, []);

    return { sessions, isLoading };
}

/**
 * Get session details with computed values
 */
export function useSessionDetails(session: Session | undefined, stationType = "PC") {
    return useMemo(() => {
        if (!session) return null;

        const durationMinutes = getDurationMinutes(new Date(session.started_at));
        const { bill, coins } = calculateBill(stationType, durationMinutes);

        return {
            ...session,
            durationMinutes,
            estimatedBill: bill,
            estimatedCoins: coins,
        };
    }, [session, stationType]);
}

/**
 * Session actions hook
 */
export function useSessionActions() {
    const [isStarting, setIsStarting] = useState(false);
    const [isEnding, setIsEnding] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const startSession = useCallback(
        async (stationId: string, userId: string, userName: string) => {
            setIsStarting(true);
            setError(null);

            try {
                const session = await startSessionService(stationId, userId, userName);
                return session;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to start session");
                throw err;
            } finally {
                setIsStarting(false);
            }
        },
        []
    );

    const endSession = useCallback(
        async (sessionId: string, stationType: string) => {
            setIsEnding(true);
            setError(null);

            try {
                const session = await endSessionService(sessionId, stationType);
                return session;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to end session");
                throw err;
            } finally {
                setIsEnding(false);
            }
        },
        []
    );

    return {
        startSession,
        endSession,
        isStarting,
        isEnding,
        error,
        clearError: () => setError(null),
    };
}

/**
 * Session timer hook - returns formatted elapsed time
 */
export function useSessionTimer(startTime: Date | undefined) {
    const [elapsed, setElapsed] = useState("");

    useEffect(() => {
        if (!startTime) {
            setElapsed("");
            return;
        }

        const updateElapsed = () => {
            const diffMs = Date.now() - startTime.getTime();
            const totalSeconds = Math.floor(diffMs / 1000);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            if (hours > 0) {
                setElapsed(
                    `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
                );
            } else {
                setElapsed(
                    `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
                );
            }
        };

        updateElapsed();
        const interval = setInterval(updateElapsed, 1000);

        return () => clearInterval(interval);
    }, [startTime]);

    return elapsed;
}
