/**
 * Billing Service
 * Manages bills and payments
 */

import { supabase } from "@/integrations/supabase/client";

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
 * Get bills paid today with profile info
 */
export async function getPaidBillsToday(): Promise<any[]> {
    const today = new Date().toISOString().split("T")[0];
    const { data, error } = await supabase
        .from("bills")
        .select("*, profiles(display_name, username), sessions(station_id, stations(name))")
        .eq("status", "paid")
        .gte("paid_at", today)
        .order("paid_at", { ascending: false });

    if (error) throw error;
    return data || [];
}

/**
 * Get pending bills with profile info
 */
export async function getPendingBillsWithInfo(): Promise<any[]> {
    const { data, error } = await supabase
        .from("bills")
        .select("*, profiles(display_name, username), sessions(station_id, stations(name, station_type), started_at, ended_at)")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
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
