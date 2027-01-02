import { useCallback, useState } from 'react';
import {
  loadActiveSession,
  registerUser,
  requestPasswordReset,
  resetPassword,
  signIn,
  signOut,
  updateActiveSessionUser,
} from '@/services';
import type {
  AuthResult,
  AuthSession,
  AuthUser,
  LoginCredentials,
  PasswordResetRequestResult,
  RegisterInput,
  ResetPasswordInput,
} from '@/types';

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

  const requestReset = useCallback(
    async (email: string): Promise<PasswordResetRequestResult> => requestPasswordReset(email),
    []
  );

  const confirmReset = useCallback(
    async (input: ResetPasswordInput): Promise<AuthResult> => resetPassword(input),
    []
  );

  const updateUser = useCallback((patch: Partial<Pick<AuthUser, 'name' | 'avatarDataUrl'>>) => {
    const updated = updateActiveSessionUser(patch);
    if (updated) {
      setSession(updated);
    }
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
    requestReset,
    confirmReset,
    updateUser,
    logout,
  };
}
