import { Client, Account, Databases, Functions, ID, Permission, Role, Storage, Teams } from 'appwrite';

const APPWRITE_ENDPOINT = (import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1').trim();
const APPWRITE_PROJECT_ID = (import.meta.env.VITE_APPWRITE_PROJECT_ID || '').trim();

if (!APPWRITE_ENDPOINT || !APPWRITE_PROJECT_ID) {
  throw new Error('Missing Appwrite env vars. Set VITE_APPWRITE_ENDPOINT and VITE_APPWRITE_PROJECT_ID.');
}

export const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export const functions = new Functions(client);
export const storage = new Storage(client);
export const teams = new Teams(client);
export { ID, Permission, Role };

export default client;
