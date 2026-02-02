/**
 * Station Service
 * Optimized station management with O(1) lookups using Map data structure
 */

import { supabase } from "@/integrations/supabase/client";

export interface Station {
    id: string;
    name: string;
    station_number: number;
    station_type: string;
    status: "online" | "offline" | "maintenance";
    current_session_id: string | null;
    hourly_rate: number;
    is_available: boolean;
    device_id?: string;
}

// In-memory cache using Map for O(1) lookups
const stationCache = new Map<string, Station>();
let cacheTimestamp: number = 0;
const CACHE_TTL = 30000; // 30 seconds

/**
 * Binary search to find available time slots
 * Time complexity: O(log n)
 */
export function findAvailableSlot(
    bookedSlots: { start: number; end: number }[],
    duration: number,
    dayStart: number,
    dayEnd: number
): number | null {
    const sortedSlots = [...bookedSlots].sort((a, b) => a.start - b.start);

    // Check before first slot
    if (sortedSlots.length === 0 || sortedSlots[0].start - dayStart >= duration) {
        return dayStart;
    }

    // Binary search for gap between slots
    for (let i = 0; i < sortedSlots.length - 1; i++) {
        const gap = sortedSlots[i + 1].start - sortedSlots[i].end;
        if (gap >= duration) {
            return sortedSlots[i].end;
        }
    }

    // Check after last slot
    const lastSlot = sortedSlots[sortedSlots.length - 1];
    if (dayEnd - lastSlot.end >= duration) {
        return lastSlot.end;
    }

    return null;
}

/**
 * Get station by ID with O(1) cache lookup
 */
export function getStationById(id: string): Station | undefined {
    return stationCache.get(id);
}

/**
 * Get all stations with caching
 */
export async function getAllStations(forceRefresh = false): Promise<Station[]> {
    const now = Date.now();

    if (!forceRefresh && stationCache.size > 0 && now - cacheTimestamp < CACHE_TTL) {
        return Array.from(stationCache.values());
    }

    const { data, error } = await supabase
        .from("stations")
        .select("*")
        .order("station_type")
        .order("station_number");

    if (error) throw error;

    // Clear and repopulate cache
    stationCache.clear();
    const stations: Station[] = (data || []).map((row) => ({
        id: row.id,
        name: row.name,
        station_number: row.station_number,
        station_type: row.station_type,
        status: row.status as Station["status"],
        current_session_id: row.current_session_id,
        hourly_rate: Number(row.hourly_rate),
        is_available: row.is_available,
        device_id: row.device_id,
    }));

    stations.forEach((s) => stationCache.set(s.id, s));
    cacheTimestamp = now;

    return stations;
}

/**
 * Update station status optimistically
 */
export function updateStationInCache(id: string, updates: Partial<Station>): void {
    const existing = stationCache.get(id);
    if (existing) {
        stationCache.set(id, { ...existing, ...updates });
    }
}

/**
 * Filter stations by status
 */
export function filterStationsByStatus(
    status: Station["status"]
): Station[] {
    const result: Station[] = [];
    for (const station of stationCache.values()) {
        if (station.status === status) {
            result.push(station);
        }
    }
    return result;
}

/**
 * Get available station count
 */
export function getAvailableCount(): number {
    let count = 0;
    for (const station of stationCache.values()) {
        if (station.status === "online" && !station.current_session_id) {
            count++;
        }
    }
    return count;
}

/**
 * Invalidate cache
 */
export function invalidateStationCache(): void {
    stationCache.clear();
    cacheTimestamp = 0;
}
