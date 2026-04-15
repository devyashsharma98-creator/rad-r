/**
 * Billing Service - Appwrite
 * Manages bills and payments
 */

import { databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Profile, Bill as AppBill, Station } from "@/integrations/appwrite/types";
import { Query } from "appwrite";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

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

export async function getPendingBills(): Promise<Bill[]> {
    const result = await databases.listDocuments<AppBill>(DB_ID, COLLECTIONS.bills, [
        Query.equal('status', 'pending'),
    ]);

    return (result.documents || []).map(b => ({
        id: b.$id,
        user_id: b.user_id,
        session_id: b.session_id,
        amount: Number(b.amount),
        status: b.status as Bill["status"],
        payment_method: b.payment_method,
        paid_at: b.paid_at,
        created_at: b.created_at || '',
    }));
}

export async function getTodayRevenue(): Promise<number> {
    const today = new Date().toISOString().split("T")[0];
    const result = await databases.listDocuments<AppBill>(DB_ID, COLLECTIONS.bills, [
        Query.equal('status', 'paid'),
    ]);

    return (result.documents || [])
        .filter(b => b.paid_at?.startsWith(today))
        .reduce((sum, b) => sum + Number(b.amount), 0) || 0;
}

export async function getPaidBillsToday(): Promise<BillWithInfo[]> {
    const today = new Date().toISOString().split("T")[0];
    
    const billsResult = await databases.listDocuments<AppBill>(DB_ID, COLLECTIONS.bills, [
        Query.equal('status', 'paid'),
        Query.orderDesc('paid_at'),
    ]);

    if (!billsResult.documents || billsResult.documents.length === 0) return [];

    const todayBills = billsResult.documents.filter(b => b.paid_at?.startsWith(today));
    if (todayBills.length === 0) return [];

    const userIds = Array.from(new Set(todayBills.map(b => b.user_id)));
    const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
        Query.equal('user_id', userIds),
    ]);

    return todayBills.map(bill => ({
        id: bill.$id,
        user_id: bill.user_id,
        session_id: bill.session_id,
        amount: Number(bill.amount),
        status: bill.status as Bill["status"],
        payment_method: bill.payment_method,
        paid_at: bill.paid_at,
        created_at: bill.created_at || '',
        profiles: profilesResult.documents?.find(p => p.user_id === bill.user_id) || null,
    }));
}

export async function getPendingBillsWithInfo(): Promise<BillWithInfo[]> {
    const billsResult = await databases.listDocuments<AppBill>(DB_ID, COLLECTIONS.bills, [
        Query.equal('status', 'pending'),
        Query.orderDesc('created_at'),
    ]);

    if (!billsResult.documents || billsResult.documents.length === 0) return [];

    const userIds = Array.from(new Set(billsResult.documents.map(b => b.user_id)));
    const profilesResult = await databases.listDocuments<Profile>(DB_ID, COLLECTIONS.profiles, [
        Query.equal('user_id', userIds),
    ]);

    return billsResult.documents.map(bill => ({
        id: bill.$id,
        user_id: bill.user_id,
        session_id: bill.session_id,
        amount: Number(bill.amount),
        status: bill.status as Bill["status"],
        payment_method: bill.payment_method,
        paid_at: bill.paid_at,
        created_at: bill.created_at || '',
        profiles: profilesResult.documents?.find(p => p.user_id === bill.user_id) || null,
    }));
}

export async function markBillAsPaid(id: string, method: string): Promise<void> {
    await databases.updateDocument(DB_ID, COLLECTIONS.bills, id, {
        status: "paid",
        payment_method: method,
        paid_at: new Date().toISOString()
    });
}