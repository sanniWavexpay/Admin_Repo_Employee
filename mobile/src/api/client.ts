import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') ||
  'https://admin-repo-employee.onrender.com/api';

const TOKEN_KEY = 'worksync_mobile_token';
const USER_KEY = 'worksync_mobile_user';
const BIO_TOKEN_KEY = 'worksync_bio_token';
const BIO_USER_KEY = 'worksync_bio_user';
const BIO_LOGIN_LOCK_KEY = 'worksync_bio_login_lock';
const ONBOARDING_SEEN_KEY = 'worksync_onboarding_seen';

async function getStorageItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof globalThis.localStorage !== 'undefined'
        ? globalThis.localStorage.getItem(key)
        : null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function setStorageItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.setItem(key, value);
      }
    } catch {}
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteStorageItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.removeItem(key);
      }
    } catch {}
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

let onUnauthorizedCallback: (() => void) | null = null;

export function setUnauthorizedHandler(cb: (() => void) | null) {
  onUnauthorizedCallback = cb;
}

export async function saveSession(token: string, user: any) {
  await setStorageItem(TOKEN_KEY, token);
  await setStorageItem(USER_KEY, JSON.stringify(user));
  await setStorageItem(BIO_TOKEN_KEY, token);
  await setStorageItem(BIO_USER_KEY, JSON.stringify(user));
}

export async function loadBiometricLink(): Promise<{ token: string | null; user: any | null }> {
  try {
    const [token, userStr] = await Promise.all([
      getStorageItem(BIO_TOKEN_KEY),
      getStorageItem(BIO_USER_KEY),
    ]);
    return { token, user: userStr ? JSON.parse(userStr) : null };
  } catch {
    return { token: null, user: null };
  }
}

export async function clearBiometricLink() {
  await deleteStorageItem(BIO_TOKEN_KEY);
  await deleteStorageItem(BIO_USER_KEY);
}

export interface BioLoginLockState {
  failedCount: number;
  lockedUntil: number;
}

export async function getBioLoginLock(): Promise<BioLoginLockState> {
  try {
    const raw = await getStorageItem(BIO_LOGIN_LOCK_KEY);
    if (!raw) return { failedCount: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    const lockedUntil = Number(parsed?.lockedUntil || 0);
    if (lockedUntil > 0 && Date.now() >= lockedUntil) {
      await deleteStorageItem(BIO_LOGIN_LOCK_KEY);
      return { failedCount: 0, lockedUntil: 0 };
    }
    return {
      failedCount: Number(parsed?.failedCount || 0),
      lockedUntil,
    };
  } catch {
    return { failedCount: 0, lockedUntil: 0 };
  }
}

export async function recordBioLoginFailure(): Promise<BioLoginLockState> {
  const cur = await getBioLoginLock();
  const nextCount = Math.min(5, cur.failedCount + 1);
  const lockedUntil = nextCount >= 5 ? Date.now() + 24 * 60 * 60 * 1000 : 0;
  const next = { failedCount: nextCount, lockedUntil };
  await setStorageItem(BIO_LOGIN_LOCK_KEY, JSON.stringify(next));
  return next;
}

export async function resetBioLoginLock(): Promise<void> {
  await deleteStorageItem(BIO_LOGIN_LOCK_KEY);
}

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    const val = await getStorageItem(ONBOARDING_SEEN_KEY);
    return val === '1';
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  await setStorageItem(ONBOARDING_SEEN_KEY, '1');
}

export async function loadSession(): Promise<{ token: string | null; user: any | null }> {
  try {
    const [token, rawUser] = await Promise.all([
      getStorageItem(TOKEN_KEY),
      getStorageItem(USER_KEY),
    ]);
    return {
      token,
      user: rawUser ? JSON.parse(rawUser) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export async function clearSession() {
  try {
    await Promise.all([
      deleteStorageItem(TOKEN_KEY),
      deleteStorageItem(USER_KEY),
    ]);
  } catch {}
}

export async function apiRequest<T = any>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: any;
    token?: string | null;
  } = {}
): Promise<T> {
  const { method = 'GET', body, token } = options;
  const authToken = token !== undefined ? token : await getStorageItem(TOKEN_KEY);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text || 'Unexpected server response' };
  }

  const isBiometricFail = Boolean(json?.faceMismatch || json?.faceNotRecognized || json?.biometricRequired);
  if (res.status === 401 && !isBiometricFail) {
    await clearSession();
    onUnauthorizedCallback?.();
  }

  if (!res.ok) {
    throw new Error(json?.message || `Request failed (${res.status})`);
  }

  return json as T;
}

