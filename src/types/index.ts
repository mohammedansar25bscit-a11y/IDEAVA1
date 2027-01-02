export interface ModuleSummary {
  id: string;
  title: string;
  description: string;
}

export interface ApiResponse<T> {
  data: T;
  error: string | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'member' | 'admin';
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  expiresAt: number;
  remember: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface AuthResult {
  ok: boolean;
  session?: AuthSession;
  error?: string;
  lockedUntil?: number;
}
