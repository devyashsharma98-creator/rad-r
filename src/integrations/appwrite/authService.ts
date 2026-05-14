import { account, ID } from './client';

type AuthListener = () => void;

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    return typeof message === 'string' ? message : '';
  }
  return '';
};

const isRecoverableSessionError = (error: unknown) => {
  const message = getErrorMessage(error);
  return message.includes('prohibited') || message.includes('session is active');
};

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
    try {
      const session = await account.createEmailPasswordSession({ email, password });
      this.notifyAuthChanged();
      return session;
    } catch (error: unknown) {
      if (isRecoverableSessionError(error)) {
        try { await account.deleteSession('current'); } catch { /* ignore */ }
        const session = await account.createEmailPasswordSession({ email, password });
        this.notifyAuthChanged();
        return session;
      }
      throw error;
    }
  }

  async signUp(email: string, password: string, name?: string, userId?: string) {
    try {
      let user;
      try {
        user = await account.create({
          userId: userId || ID.unique(),
          email,
          password,
          name,
        });
      } catch (err: unknown) {
        if (isRecoverableSessionError(err)) {
          try { await account.deleteSession('current'); } catch { /* ignore */ }
          user = await account.create({
            userId: userId || ID.unique(),
            email,
            password,
            name,
          });
        } else {
          throw err;
        }
      }

      let session;
      try {
        session = await account.createEmailPasswordSession({ email, password });
      } catch (err: unknown) {
        if (isRecoverableSessionError(err)) {
          try { await account.deleteSession('current'); } catch { /* ignore */ }
          session = await account.createEmailPasswordSession({ email, password });
        } else {
          throw err;
        }
      }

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
    return await account.createRecovery({
      email,
      url: `${window.location.origin}/reset-password`,
    });
  }

  async completePasswordRecovery(userId: string, secret: string, password: string) {
    return await account.updateRecovery({ userId, secret, password });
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
