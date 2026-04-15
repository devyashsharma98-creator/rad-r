import { databases } from './client';
import { APPWRITE_CONFIG } from './types';
import { Query } from 'appwrite';

class DatabaseService {
  private databaseId = APPWRITE_CONFIG.DATABASE_ID;

  async listDocuments<T>(collectionId: string, queries: string[] = []): Promise<{ documents: T[] }> {
    return await databases.listDocuments(this.databaseId, collectionId, queries);
  }

  async getDocument<T>(collectionId: string, documentId: string): Promise<T> {
    return await databases.getDocument(this.databaseId, collectionId, documentId);
  }

  async createDocument<T>(collectionId: string, documentId: string, data: Partial<T>): Promise<T> {
    return await databases.createDocument(this.databaseId, collectionId, documentId, data);
  }

  async updateDocument<T>(collectionId: string, documentId: string, data: Partial<T>): Promise<T> {
    return await databases.updateDocument(this.databaseId, collectionId, documentId, data);
  }

  async deleteDocument(collectionId: string, documentId: string): Promise<void> {
    return await databases.deleteDocument(this.databaseId, collectionId, documentId);
  }

  async countDocuments(collectionId: string, queries: string[] = []): Promise<number> {
    const result = await databases.listDocuments(this.databaseId, collectionId, [
      Query.limit(0),
      ...queries
    ]);
    return result.total;
  }
}

export const db = new DatabaseService();
export default db;

// Query helpers
export const Queries = {
  equal: (attribute: string, value: unknown) => Query.equal(attribute, value),
  notEqual: (attribute: string, value: unknown) => Query.notEqual(attribute, value),
  greaterThan: (attribute: string, value: unknown) => Query.greaterThan(attribute, value),
  greaterThanEqual: (attribute: string, value: unknown) => Query.greaterThanEqual(attribute, value),
  lessThan: (attribute: string, value: unknown) => Query.lessThan(attribute, value),
  lessThanEqual: (attribute: string, value: unknown) => Query.lessThanEqual(attribute, value),
  contains: (attribute: string, value: string) => Query.contains(attribute, value),
  search: (attribute: string, value: string) => Query.search(attribute, value),
  orderAsc: (attribute: string) => Query.orderAsc(attribute),
  orderDesc: (attribute: string) => Query.orderDesc(attribute),
  limit: (count: number) => Query.limit(count),
  offset: (offset: number) => Query.offset(offset),
};