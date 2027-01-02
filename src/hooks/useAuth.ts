import { useCallback, useState } from 'react';
import { loadActiveSession, signIn, signOut } from '@/services';
import type { AuthResult, AuthSession, LoginCredentials } from '@/types';

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(() => loadActiveSession());

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthResult> => {
    const result = await signIn(credentials);
    if (result.ok && result.session) {
      setSession(result.session);
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    signOut();
    setSession(null);
  }, []);

  return {
    session,
    user: session?.user ?? null,
    isAuthenticated: session !== null,
    login,
    logout,
  };
}
