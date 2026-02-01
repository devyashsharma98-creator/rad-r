/**
 * Date Utilities
 * Time and date manipulation with memoization
 */

import { memoize } from "./algorithms";

/**
 * Format duration in human readable format
 */
export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/**
 * Format duration from start time to now
 */
export function formatElapsedTime(startTime: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - startTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    return formatDuration(diffMins);
}

/**
 * Format time in HH:MM format
 */
export function formatTime(date: Date): string {
    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

/**
 * Check if time is within operating hours
 * Memoized for performance (key = hour of day)
 */
export const isWithinOperatingHours = memoize(
    (hour: number, openHour = 10, closeHour = 23): boolean => {
        return hour >= openHour && hour < closeHour;
    },
    (hour) => `${hour}`
);

/**
 * Check if current time is peak hours
 * Peak hours: 4 PM - 10 PM (16:00 - 22:00)
 */
export const isPeakHour = memoize(
    (hour: number): boolean => {
        return hour >= 16 && hour < 22;
    },
    (hour) => `peak-${hour}`
);

/**
 * Get rate multiplier based on time
 * Peak hours have 1.5x rate
 */
export function getRateMultiplier(date = new Date()): number {
    return isPeakHour(date.getHours()) ? 1.5 : 1.0;
}

/**
 * Calculate session duration in minutes
 */
export function getSessionDuration(
    startTime: Date,
    endTime: Date = new Date()
): number {
    return Math.max(0, Math.floor((endTime.getTime() - startTime.getTime()) / 60000));
}

/**
 * Get time until next milestone (15 min, 30 min, 1 hr marks)
 */
export function getTimeToNextMilestone(durationMinutes: number): number {
    const milestones = [15, 30, 60, 90, 120, 180, 240];
    for (const milestone of milestones) {
        if (durationMinutes < milestone) {
            return milestone - durationMinutes;
        }
    }
    // After 4 hours, next milestone is every 60 mins
    const nextHourMark = Math.ceil(durationMinutes / 60) * 60;
    return nextHourMark - durationMinutes;
}

/**
 * Format date as relative time
 */
export function formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
}

/**
 * Get start of day
 */
export function startOfDay(date: Date = new Date()): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
}

/**
 * Get end of day
 */
export function endOfDay(date: Date = new Date()): Date {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
}
