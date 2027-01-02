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

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  remember?: boolean;
}

export interface PasswordStrength {
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export interface ResetPasswordInput {
  email: string;
  code: string;
  password: string;
  confirmPassword: string;
}

export interface PasswordResetRequestResult {
  ok: boolean;
  message: string;
  demoCode?: string;
  expiresAt?: number;
  error?: string;
}

export interface AuthResult {
  ok: boolean;
  session?: AuthSession;
  error?: string;
  fieldErrors?: Partial<Record<'name' | 'email' | 'password' | 'confirmPassword' | 'code', string>>;
  lockedUntil?: number;
}
