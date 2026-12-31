import { useSyncExternalStore } from 'react';
import type { User } from './models';
import { useDb } from './store';

const SESSION_USER_KEY = 'otter.tabUserId';
const LAST_USER_KEY = 'otter.lastUserId';

const listeners = new Set<() => void>();

function notifySession() {
  for (const fn of listeners) fn();
}

export function getUserId(): string | null {
  try {
    const tab = sessionStorage.getItem(SESSION_USER_KEY);
    if (tab !== null) return tab || null;
    const last = localStorage.getItem(LAST_USER_KEY);
    if (last) {
      sessionStorage.setItem(SESSION_USER_KEY, last);
      return last;
    }
    return null;
  } catch {
    return null;
  }
}

export function setUserId(id: string | null): void {
  try {
    if (id === null) {
      sessionStorage.setItem(SESSION_USER_KEY, '');
      localStorage.removeItem(LAST_USER_KEY);
    } else {
      sessionStorage.setItem(SESSION_USER_KEY, id);
      localStorage.setItem(LAST_USER_KEY, id);
    }
  } catch {
    // ignore storage errors
  }
  notifySession();
}

function subscribeSession(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useUser(): User | null {
  const userId = useSyncExternalStore(subscribeSession, getUserId, () => null);
  return useDb((s) => (userId ? (s.users.find((u) => u.id === userId) ?? null) : null));
}
