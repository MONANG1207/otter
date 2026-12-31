import { useEffect, useState, useSyncExternalStore } from 'react';
import { createDb } from './localRepository';
import type { DbState } from './models';
import { createRepository } from './repository';

const deps = {
  storage: typeof window !== 'undefined' ? window.localStorage : ({} as Storage),
  now: () => Date.now(),
  random: () => Math.random(),
};

export const db = createDb(deps);
export const repo = createRepository(db, deps);

let timersStarted = false;

export function startStoreSync(): void {
  if (timersStarted || typeof window === 'undefined') return;
  timersStarted = true;

  repo.tick();

  window.addEventListener('storage', () => {
    db.syncFromStorage();
    repo.tick();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      db.syncFromStorage();
      repo.tick();
    }
  });

  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      repo.tick();
    }
  }, 1000);
}

export function useDb<T>(select: (s: DbState) => T): T {
  const state = useSyncExternalStore(db.subscribe, db.get, db.get);
  return select(state);
}

export function useNow(everyMs = 500): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), everyMs);
    return () => window.clearInterval(id);
  }, [everyMs]);
  return now;
}
