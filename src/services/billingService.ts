/**
 * Billing Service
 * Manages bills and payments
 */

import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "./profileService";

export interface Bill {
    id: string;
    user_id: string;
    session_id: string | null;
    amount: number;
    status: "pending" | "paid" | "cancelled";
    payment_method?: string;
    paid_at?: string;
    created_at: string;
}

type ProfileSummary = Pick<Profile, "user_id" | "display_name" | "username">;

interface SessionStationInfo {
    name: string | null;
    station_type?: string | null;
}

interface SessionInfo {
    station_id: string | null;
    started_at?: string | null;
    ended_at?: string | null;
    stations?: SessionStationInfo | null;
}

export interface BillWithInfo extends Bill {
    sessions?: SessionInfo | null;
    profiles?: ProfileSummary | null;
}

/**
 * Get pending bills
 */
export async function getPendingBills(): Promise<Bill[]> {
    const { data, error } = await supabase
        .from("bills")
        .select("*")
        .eq("status", "pending");

    if (error) throw error;
    return (data || []).map(b => ({
        ...b,
        amount: Number(b.amount)
    }));
}

/**
 * Get today's revenue
 */
export async function getTodayRevenue(): Promise<number> {
    const today = new Date().toISOString().split("T")[0];
    const { data, error } = await supabase
        .from("bills")
        .select("amount")
        .eq("status", "paid")
        .gte("paid_at", today);

    if (error) throw error;
    return data?.reduce((sum, b) => sum + Number(b.amount), 0) || 0;
}

/**
 * Get bills paid today with profile info (Manual Join)
 */
export async function getPaidBillsToday(): Promise<BillWithInfo[]> {
    const today = new Date().toISOString().split("T")[0];
    
    // 1. Fetch bills
    const { data: bills, error: bError } = await supabase
        .from("bills")
        .select("*, sessions!bills_session_id_fkey(station_id, stations!sessions_station_id_fkey(name))")
        .eq("status", "paid")
        .gte("paid_at", today)
        .order("paid_at", { ascending: false });

    if (bError) throw bError;
    if (!bills || bills.length === 0) return [];

    // 2. Fetch profiles for these users
    const userIds = Array.from(new Set(bills.map(b => b.user_id)));
    const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

    if (pError) throw pError;

    // 3. Map together
    return bills.map(bill => ({
        ...bill,
        amount: Number(bill.amount),
        profiles: profiles?.find(p => p.user_id === bill.user_id) || null,
    }));
}

/**
 * Get pending bills with profile info (Manual Join)
 */
export async function getPendingBillsWithInfo(): Promise<BillWithInfo[]> {
    // 1. Fetch bills
    const { data: bills, error: bError } = await supabase
        .from("bills")
        .select("*, sessions!bills_session_id_fkey(station_id, stations!sessions_station_id_fkey(name, station_type), started_at, ended_at)")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

    if (bError) throw bError;
    if (!bills || bills.length === 0) return [];

    // 2. Fetch profiles
    const userIds = Array.from(new Set(bills.map(b => b.user_id)));
    const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

    if (pError) throw pError;

    // 3. Map together
    return bills.map(bill => ({
        ...bill,
        amount: Number(bill.amount),
        profiles: profiles?.find(p => p.user_id === bill.user_id) || null,
    }));
}

/**
 * Mark bill as paid
 */
export async function markBillAsPaid(id: string, method: string): Promise<void> {
    const { error } = await supabase
        .from("bills")
        .update({
            status: "paid",
            payment_method: method,
            paid_at: new Date().toISOString()
        })
        .eq("id", id);

    if (error) throw error;
}
