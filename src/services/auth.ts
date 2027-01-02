import { APP_CONFIG } from '@/config/app';
import type {
  AuthResult,
  AuthSession,
  AuthUser,
  LoginCredentials,
  PasswordResetRequestResult,
  PasswordStrength,
  RegisterInput,
  ResetPasswordInput,
} from '@/types';

const SESSION_KEY = `${APP_CONFIG.storagePrefix}:auth-session`;
const ATTEMPTS_KEY = `${APP_CONFIG.storagePrefix}:auth-attempts`;
const USERS_KEY = `${APP_CONFIG.storagePrefix}:auth-users`;
const RESETS_KEY = `${APP_CONFIG.storagePrefix}:auth-resets`;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const PBKDF2_ITERATIONS = 100_000;
const SHORT_SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours
const LONG_SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 60 seconds

export const DEMO_CREDENTIALS = {
  email: 'demo@ideava.app',
  password: 'Ideava@2027',
} as const;

interface StoredAccount {
  user: AuthUser;
  saltHex: string;
  hashHex: string;
}

interface FailedAttempts {
  count: number;
  lockedUntil: number | null;
}

let cachedDemoAccount: StoredAccount | null = null;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const saltBytes = hexToBytes(saltHex);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

async function getDemoAccount(): Promise<StoredAccount> {
  if (cachedDemoAccount) return cachedDemoAccount;

  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = bytesToHex(saltBytes);
  const hashHex = await hashPassword(DEMO_CREDENTIALS.password, saltHex);

  cachedDemoAccount = {
    user: {
      id: 'usr-demo-01',
      name: 'Ansar',
      email: DEMO_CREDENTIALS.email,
      role: 'admin',
    },
    saltHex,
    hashHex,
  };

  return cachedDemoAccount;
}

function readAttempts(): FailedAttempts {
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return { count: 0, lockedUntil: null };
    return JSON.parse(raw) as FailedAttempts;
  } catch {
    return { count: 0, lockedUntil: null };
  }
}

function writeAttempts(attempts: FailedAttempts): void {
  try {
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function clearAttempts(): void {
  try {
    window.localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function createSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return bytesToHex(bytes);
}

function saveSession(session: AuthSession): void {
  try {
    const primary = session.remember ? window.localStorage : window.sessionStorage;
    const secondary = session.remember ? window.sessionStorage : window.localStorage;
    secondary.removeItem(SESSION_KEY);
    primary.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors.
  }
}

export function loadActiveSession(): AuthSession | null {
  for (const store of [window.sessionStorage, window.localStorage]) {
    try {
      const raw = store.getItem(SESSION_KEY);
      if (!raw) continue;
      const session = JSON.parse(raw) as AuthSession;
      if (typeof session.expiresAt === 'number' && session.expiresAt > Date.now()) {
        return session;
      }
      store.removeItem(SESSION_KEY);
    } catch {
      // Ignore malformed session entries.
    }
  }
  return null;
}

export function signOut(): void {
  for (const store of [window.sessionStorage, window.localStorage]) {
    try {
      store.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
}

export function updateActiveSessionUser(patch: Partial<Pick<AuthUser, 'name' | 'avatarDataUrl'>>): AuthSession | null {
  const active = loadActiveSession();
  if (!active) return null;

  const updated: AuthSession = {
    ...active,
    user: {
      ...active.user,
      ...patch,
    },
  };
  saveSession(updated);
  return updated;
}

function readRegisteredAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeRegisteredAccounts(accounts: StoredAccount[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function validatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;
  const score = Math.min(4, Math.max(0, password.length === 0 ? 0 : passed - (checks.minLength ? 0 : 1)));

  let label: PasswordStrength['label'] = 'Weak';
  if (score >= 4) label = 'Strong';
  else if (score === 3) label = 'Good';
  else if (score === 2) label = 'Fair';

  return { score, label, checks };
}

function createSession(user: AuthUser, remember: boolean): AuthSession {
  return {
    user,
    token: createSessionToken(),
    expiresAt: Date.now() + (remember ? LONG_SESSION_MS : SHORT_SESSION_MS),
    remember,
  };
}

export async function signIn({
  email,
  password,
  remember = false,
}: LoginCredentials): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  const attempts = readAttempts();
  if (attempts.lockedUntil && attempts.lockedUntil > Date.now()) {
    const secondsLeft = Math.ceil((attempts.lockedUntil - Date.now()) / 1000);
    return {
      ok: false,
      error: `Too many attempts. Try again in ${secondsLeft}s.`,
      lockedUntil: attempts.lockedUntil,
    };
  }

  const demoAccount = await getDemoAccount();
  // Check stored/overridden accounts before the default demo entry so resets take effect.
  const accounts = [...readRegisteredAccounts(), demoAccount];
  const matched = accounts.find((acc) => constantTimeEqual(normalizedEmail, acc.user.email));

  let passwordMatches = false;
  if (matched) {
    const candidateHash = await hashPassword(password, matched.saltHex);
    passwordMatches = constantTimeEqual(candidateHash, matched.hashHex);
  } else {
    // Burn a derivation cycle to keep timing consistent for unknown emails.
    await hashPassword(password, demoAccount.saltHex);
  }

  if (!matched || !passwordMatches) {
    const nextCount = attempts.count + 1;
    if (nextCount >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_MS;
      writeAttempts({ count: 0, lockedUntil });
      return {
        ok: false,
        error: 'Too many failed attempts. Account temporarily locked for 60s.',
        lockedUntil,
      };
    }

    writeAttempts({ count: nextCount, lockedUntil: null });
    const remaining = MAX_FAILED_ATTEMPTS - nextCount;
    return {
      ok: false,
      error: `Invalid email or password. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`,
    };
  }

  clearAttempts();
  const session = createSession(matched.user, remember);
  saveSession(session);
  return { ok: true, session };
}

export async function registerUser({
  name,
  email,
  password,
  confirmPassword,
  remember = true,
}: RegisterInput): Promise<AuthResult> {
  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const fieldErrors: NonNullable<AuthResult['fieldErrors']> = {};

  if (trimmedName.length < 2) {
    fieldErrors.name = 'Full name must be at least 2 characters.';
  }

  if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  const strength = validatePasswordStrength(password);
  if (
    !strength.checks.minLength ||
    !strength.checks.hasUpper ||
    !strength.checks.hasLower ||
    !strength.checks.hasNumber
  ) {
    fieldErrors.password = 'Use 8+ chars with uppercase, lowercase, and a number.';
  }

  if (confirmPassword !== password) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: 'Please fix the highlighted fields.',
      fieldErrors,
    };
  }

  const registered = readRegisteredAccounts();
  const emailTaken =
    normalizedEmail === DEMO_CREDENTIALS.email ||
    registered.some((acc) => acc.user.email === normalizedEmail);

  if (emailTaken) {
    return {
      ok: false,
      error: 'An account with this email already exists.',
      fieldErrors: { email: 'This email is already registered.' },
    };
  }

  const saltHex = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const hashHex = await hashPassword(password, saltHex);
  const newUser: AuthUser = {
    id: `usr-${bytesToHex(crypto.getRandomValues(new Uint8Array(4)))}`,
    name: trimmedName,
    email: normalizedEmail,
    role: 'member',
  };

  writeRegisteredAccounts([...registered, { user: newUser, saltHex, hashHex }]);
  clearAttempts();

  const session = createSession(newUser, remember);
  saveSession(session);
  return { ok: true, session };
}

interface StoredResetToken {
  email: string;
  codeHashHex: string;
  expiresAt: number;
}

async function hashResetCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return bytesToHex(new Uint8Array(digest));
}

function readResetTokens(): StoredResetToken[] {
  try {
    const raw = window.localStorage.getItem(RESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return (parsed as StoredResetToken[]).filter((item) => item.expiresAt > Date.now());
  } catch {
    return [];
  }
}

function writeResetTokens(tokens: StoredResetToken[]): void {
  try {
    window.localStorage.setItem(RESETS_KEY, JSON.stringify(tokens));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function generateSixDigitCode(): string {
  const values = crypto.getRandomValues(new Uint32Array(1));
  return String(values[0] % 1_000_000).padStart(6, '0');
}

export async function requestPasswordReset(email: string): Promise<PasswordResetRequestResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
    return {
      ok: false,
      message: '',
      error: 'Please enter a valid email address.',
    };
  }

  const registered = readRegisteredAccounts();
  const accountExists =
    normalizedEmail === DEMO_CREDENTIALS.email ||
    registered.some((acc) => acc.user.email === normalizedEmail);

  if (!accountExists) {
    return {
      ok: true,
      message: 'If an account matches this email, a 6-digit recovery code has been issued.',
    };
  }

  const code = generateSixDigitCode();
  const codeHashHex = await hashResetCode(code);
  const expiresAt = Date.now() + RESET_CODE_TTL_MS;
  const remaining = readResetTokens().filter((item) => item.email !== normalizedEmail);

  writeResetTokens([...remaining, { email: normalizedEmail, codeHashHex, expiresAt }]);

  return {
    ok: true,
    message: 'Recovery code generated. Enter it below within 10 minutes to reset your password.',
    demoCode: code,
    expiresAt,
  };
}

export async function resetPassword({
  email,
  code,
  password,
  confirmPassword,
}: ResetPasswordInput): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedCode = code.trim();
  const fieldErrors: NonNullable<AuthResult['fieldErrors']> = {};

  if (!/^\d{6}$/.test(trimmedCode)) {
    fieldErrors.code = 'Enter the 6-digit recovery code.';
  }

  const strength = validatePasswordStrength(password);
  if (
    !strength.checks.minLength ||
    !strength.checks.hasUpper ||
    !strength.checks.hasLower ||
    !strength.checks.hasNumber
  ) {
    fieldErrors.password = 'Use 8+ chars with uppercase, lowercase, and a number.';
  }

  if (confirmPassword !== password) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors };
  }

  const tokens = readResetTokens();
  const token = tokens.find((item) => item.email === normalizedEmail);
  const candidateHash = await hashResetCode(trimmedCode);

  if (!token || token.expiresAt <= Date.now() || !constantTimeEqual(candidateHash, token.codeHashHex)) {
    return {
      ok: false,
      error: 'Invalid or expired recovery code. Request a new code and try again.',
      fieldErrors: { code: 'Invalid or expired code.' },
    };
  }

  const saltHex = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const hashHex = await hashPassword(password, saltHex);
  const registered = readRegisteredAccounts();
  const existingIndex = registered.findIndex((acc) => acc.user.email === normalizedEmail);

  if (existingIndex >= 0) {
    registered[existingIndex] = {
      user: registered[existingIndex].user,
      saltHex,
      hashHex,
    };
    writeRegisteredAccounts(registered);
  } else if (normalizedEmail === DEMO_CREDENTIALS.email) {
    const demoAccount = await getDemoAccount();
    writeRegisteredAccounts([...registered, { user: demoAccount.user, saltHex, hashHex }]);
  }

  writeResetTokens(tokens.filter((item) => item.email !== normalizedEmail));
  clearAttempts();
  return { ok: true };
}
