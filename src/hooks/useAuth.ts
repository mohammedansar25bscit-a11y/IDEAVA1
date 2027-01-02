import { useCallback, useState } from 'react';
import { loadActiveSession, registerUser, signIn, signOut } from '@/services';
import type { AuthResult, AuthSession, LoginCredentials, RegisterInput } from '@/types';

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(() => loadActiveSession());

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthResult> => {
    const result = await signIn(credentials);
    if (result.ok && result.session) {
      setSession(result.session);
    }
    return result;
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    const result = await registerUser(input);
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
    register,
    logout,
  };
}
