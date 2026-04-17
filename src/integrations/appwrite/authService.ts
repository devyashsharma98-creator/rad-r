import { account, ID } from './client';

type AuthListener = () => void;

class AuthService {
  private listeners = new Set<AuthListener>();

  private notifyAuthChanged() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (error) {
        console.error('Auth listener failed:', error);
      }
    });
  }

  subscribe(listener: AuthListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async getCurrentUser() {
    try {
      return await account.get();
    } catch {
      return null;
    }
  }

  async signIn(email: string, password: string) {
    const session = await account.createEmailPasswordSession({ email, password });
    this.notifyAuthChanged();
    return session;
  }

  async signUp(email: string, password: string, name?: string, userId?: string) {
    try {
      const user = await account.create({
        userId: userId || ID.unique(),
        email,
        password,
        name,
      });
      const session = await account.createEmailPasswordSession({ email, password });
      this.notifyAuthChanged();
      return { user, session };
    } catch (error) {
      console.error('SignUp error:', error);
      throw error;
    }
  }

  async signOut() {
    const result = await account.deleteSession('current');
    this.notifyAuthChanged();
    return result;
  }

  async resetPassword(email: string) {
    return await account.createPasswordRecovery({
      email,
      url: `${window.location.origin}/reset-password`,
    });
  }

  async updatePassword(password: string) {
    return await account.updatePassword({ password });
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
