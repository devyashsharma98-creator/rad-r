/**
 * useStreak Hook
 * Manages daily login streaks and freeze tokens
 * 
 * @author Devyash Labs
 */

import { useState, useEffect, useCallback } from "react";
import { startOfDay, endOfDay } from "@/lib/dateUtils";

export function useStreak() {
    // In a real app, these would come from the database
    const [currentStreak, setCurrentStreak] = useState(5);
    const [longestStreak, setLongestStreak] = useState(12);
    const [freezeTokens, setFreezeTokens] = useState(2);
    const [lastLoginDate, setLastLoginDate] = useState<Date>(new Date());

    const checkStreak = useCallback(() => {
        const now = new Date();
        const today = startOfDay(now);
        const lastLogin = startOfDay(lastLoginDate);

        const diffTime = Math.abs(today.getTime() - lastLogin.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            // Login consecutive day -> increment streak
            // This logic would typically happen on the backend
            // setCurrentStreak(prev => prev + 1);
        } else if (diffDays > 1) {
            // Missed a day
            if (freezeTokens > 0) {
                // Use freeze token automatically or prompt user
                // setFreezeTokens(prev => prev - 1);
            } else {
                // Reset streak
                // setCurrentStreak(0);
            }
        }
    }, [freezeTokens, lastLoginDate]);

    useEffect(() => {
        // Check for streak updates on mount
        checkStreak();
    }, [checkStreak]);

    return {
        currentStreak,
        longestStreak,
        freezeTokens,
        lastLoginDate
    };
}
