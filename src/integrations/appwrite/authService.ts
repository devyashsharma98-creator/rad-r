import { databases, account } from './client';
import { APPWRITE_CONFIG } from './types';

class AuthService {
  async getCurrentUser() {
    try {
      return await account.get();
    } catch {
      return null;
    }
  }

  async signIn(email: string, password: string) {
    return await account.createEmailPasswordSession(email, password);
  }

  async signUp(email: string, password: string, userId?: string) {
    try {
      const user = await account.create(userId || 'unique()', email, password);
      return user;
    } catch (error) {
      console.error('SignUp error:', error);
      throw error;
    }
  }

  async signOut() {
    return await account.deleteSession('current');
  }

  async resetPassword(email: string) {
    return await account.createPasswordRecovery(email, `${window.location.origin}/reset-password`);
  }

  async updatePassword(password: string) {
    return await account.updatePassword(password);
  }

  async getSession() {
    try {
      return await account.getSession('current');
    } catch {
      return null;
    }
  }

  async listSessions() {
    return await account.listSessions();
  }

  async deleteSession(sessionId: string) {
    return await account.deleteSession(sessionId);
  }
}

export const authService = new AuthService();
export default authService;