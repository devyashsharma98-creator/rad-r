/**
 * Station Service - Appwrite
 * Optimized station management with O(1) lookups using Map data structure
 */

import { databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Station } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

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

const stationCache = new Map<string, Station>();
let cacheTimestamp: number = 0;
const CACHE_TTL = 30000;

export function findAvailableSlot(
    bookedSlots: { start: number; end: number }[],
    duration: number,
    dayStart: number,
    dayEnd: number
): number | null {
    const sortedSlots = [...bookedSlots].sort((a, b) => a.start - b.start);

    if (sortedSlots.length === 0 || sortedSlots[0].start - dayStart >= duration) {
        return dayStart;
    }

    for (let i = 0; i < sortedSlots.length - 1; i++) {
        const gap = sortedSlots[i + 1].start - sortedSlots[i].end;
        if (gap >= duration) {
            return sortedSlots[i].end;
        }
    }

    const lastSlot = sortedSlots[sortedSlots.length - 1];
    if (dayEnd - lastSlot.end >= duration) {
        return lastSlot.end;
    }

    return null;
}

export function getStationById(id: string): Station | undefined {
    return stationCache.get(id);
}

export async function getAllStations(forceRefresh = false): Promise<Station[]> {
    const now = Date.now();

    if (!forceRefresh && stationCache.size > 0 && now - cacheTimestamp < CACHE_TTL) {
        return Array.from(stationCache.values());
    }

    const result = await databases.listDocuments<Station>(DB_ID, COLLECTIONS.stations, [
        Query.orderAsc('station_type'),
        Query.orderAsc('station_number'),
    ]);

    stationCache.clear();
    const stations: Station[] = (result.documents || []).map((row) => ({
        id: row.$id,
        name: row.name,
        station_number: row.station_number,
        station_type: row.station_type || 'PC',
        status: row.status || 'offline',
        current_session_id: row.current_session_id,
        hourly_rate: Number(row.hourly_rate) || 60,
        is_available: row.is_available ?? true,
        device_id: row.device_id,
    }));

    stations.forEach((s) => stationCache.set(s.id, s));
    cacheTimestamp = now;

    return stations;
}

export function updateStationInCache(id: string, updates: Partial<Station>): void {
    const existing = stationCache.get(id);
    if (existing) {
        stationCache.set(id, { ...existing, ...updates });
    }
}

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

export function getAvailableCount(): number {
    let count = 0;
    for (const station of stationCache.values()) {
        if (station.status === "online" && !station.current_session_id) {
            count++;
        }
    }
    return count;
}

export function invalidateStationCache(): void {
    stationCache.clear();
    cacheTimestamp = 0;
}

export async function updateStation(stationId: string, updates: Partial<Station>): Promise<void> {
    await databases.updateDocument(DB_ID, COLLECTIONS.stations, stationId, updates);
    invalidateStationCache();
}

export async function createStation(data: Omit<Station, 'id'>): Promise<Station> {
    const result = await databases.createDocument(DB_ID, COLLECTIONS.stations, 'unique()', data);
    invalidateStationCache();
    return { ...data, id: result.$id };
}

export async function deleteStation(stationId: string): Promise<void> {
    await databases.deleteDocument(DB_ID, COLLECTIONS.stations, stationId);
    invalidateStationCache();
}