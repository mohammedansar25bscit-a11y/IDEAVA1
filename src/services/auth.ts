import { APP_CONFIG } from '@/config/app';
import type { AuthResult, AuthSession, AuthUser, LoginCredentials } from '@/types';

const SESSION_KEY = `${APP_CONFIG.storagePrefix}:auth-session`;
const ATTEMPTS_KEY = `${APP_CONFIG.storagePrefix}:auth-attempts`;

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

export async function signIn({
  email,
  password,
  remember = false,
}: LoginCredentials): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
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
  const candidateHash = await hashPassword(password, demoAccount.saltHex);
  const emailMatches = constantTimeEqual(normalizedEmail, demoAccount.user.email);
  const passwordMatches = constantTimeEqual(candidateHash, demoAccount.hashHex);

  if (!emailMatches || !passwordMatches) {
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
  const session: AuthSession = {
    user: demoAccount.user,
    token: createSessionToken(),
    expiresAt: Date.now() + (remember ? LONG_SESSION_MS : SHORT_SESSION_MS),
    remember,
  };

  saveSession(session);
  return { ok: true, session };
}
