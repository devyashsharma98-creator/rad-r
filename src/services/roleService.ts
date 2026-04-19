import { Query } from "appwrite";
import { databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, type UserRole } from "@/integrations/appwrite/types";

const DB_ID = APPWRITE_CONFIG.DATABASE_ID;
const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;

export async function getUserRoles(userId: string): Promise<UserRole[]> {
  try {
    const result = await databases.listDocuments<UserRole>(DB_ID, COLLECTIONS.user_roles, [
      Query.equal("user_id", userId),
    ]);
    return result.documents || [];
  } catch (error) {
    // If a regular user without read permissions tries to access user_roles, Appwrite throws 401.
    // This simply means they are a regular customer. Safely return empty roles.
    return [];
  }
}

export async function isStaffOrAdmin(userId: string): Promise<boolean> {
  const roles = await getUserRoles(userId);
  return roles.some((role) => role.role === "admin" || role.role === "staff");
}

export async function isAdmin(userId: string): Promise<boolean> {
  const roles = await getUserRoles(userId);
  return roles.some((role) => role.role === "admin");
}
