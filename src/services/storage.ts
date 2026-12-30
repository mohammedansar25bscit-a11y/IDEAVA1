import { APP_CONFIG } from '@/config/app';

function buildKey(key: string): string {
  return `${APP_CONFIG.storagePrefix}:${key}`;
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(buildKey(key));
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(buildKey(key), JSON.stringify(value));
  } catch {
    // Ignore storage quota or access errors in restricted environments.
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(buildKey(key));
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}
