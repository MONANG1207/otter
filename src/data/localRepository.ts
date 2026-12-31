import type { DbState } from './models';
import { createSeed } from './seed';

export const DB_KEY = 'otter.db';

export type Deps = {
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  now: () => number;
  random: () => number;
};

export class RepoError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
    this.name = 'RepoError';
  }
}

export interface Db {
  get(): DbState;
  subscribe(fn: () => void): () => void;
  update<T>(fn: (draft: DbState) => T): T;
  reset(): void;
  syncFromStorage(): void;
  startNotice: 'none' | 'resetBadData' | 'storageBlocked';
}

function isValidState(parsed: unknown): parsed is DbState {
  if (!parsed || typeof parsed !== 'object') return false;
  const obj = parsed as Partial<DbState>;
  return (
    obj.version === 1 &&
    typeof obj.rev === 'number' &&
    Array.isArray(obj.users) &&
    Array.isArray(obj.listings) &&
    Array.isArray(obj.offers) &&
    Array.isArray(obj.orders) &&
    Array.isArray(obj.payments) &&
    Array.isArray(obj.disputes) &&
    Array.isArray(obj.notifications) &&
    Array.isArray(obj.timed) &&
    typeof obj.drafts === 'object' &&
    obj.drafts !== null &&
    typeof obj.nextOrderNo === 'number'
  );
}

function cloneState(state: DbState): DbState {
  return JSON.parse(JSON.stringify(state)) as DbState;
}

export function createDb(deps: Deps): Db {
  const listeners = new Set<() => void>();
  let startNotice: Db['startNotice'] = 'none';
  let storageBlocked = false;

  const readStorage = (): { ok: true; state: DbState | null } | { ok: false; reason: 'blocked' | 'bad' } => {
    let raw: string | null;
    try {
      raw = deps.storage.getItem(DB_KEY);
    } catch {
      return { ok: false, reason: 'blocked' };
    }
    if (raw === null) return { ok: true, state: null };
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isValidState(parsed)) return { ok: false, reason: 'bad' };
      return { ok: true, state: parsed };
    } catch {
      return { ok: false, reason: 'bad' };
    }
  };

  const writeStorage = (state: DbState): void => {
    if (storageBlocked) return;
    try {
      deps.storage.setItem(DB_KEY, JSON.stringify(state));
    } catch (err) {
      if (err instanceof Error && err.name === 'QuotaExceededError') {
        throw new RepoError('storageFull');
      }
      // If storage is blocked (e.g. SecurityError), keep working in memory
      storageBlocked = true;
    }
  };

  let memory: DbState;
  const initial = readStorage();
  if (!initial.ok) {
    if (initial.reason === 'blocked') {
      storageBlocked = true;
      startNotice = 'storageBlocked';
    } else {
      startNotice = 'resetBadData';
    }
    memory = createSeed(deps.now());
    if (!storageBlocked) {
      try {
        deps.storage.setItem(DB_KEY, JSON.stringify(memory));
      } catch {
        // ignore if quota/blocked on initial seed write
      }
    }
  } else if (initial.state === null) {
    memory = createSeed(deps.now());
    if (!storageBlocked) {
      try {
        deps.storage.setItem(DB_KEY, JSON.stringify(memory));
      } catch {
        // ignore
      }
    }
  } else {
    memory = initial.state;
  }

  const notify = () => {
    for (const fn of listeners) fn();
  };

  return {
    startNotice,
    get() {
      return memory;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    syncFromStorage() {
      const latest = readStorage();
      if (latest.ok && latest.state && latest.state.rev > memory.rev) {
        memory = latest.state;
        notify();
      }
    },
    update<T>(fn: (draft: DbState) => T): T {
      const latest = readStorage();
      const base = latest.ok && latest.state && latest.state.rev > memory.rev ? latest.state : memory;
      const draft = cloneState(base);
      const result = fn(draft);
      draft.rev += 1;
      writeStorage(draft);
      memory = draft;
      notify();
      return result;
    },
    reset() {
      const fresh = createSeed(deps.now());
      fresh.rev = memory.rev + 1;
      writeStorage(fresh);
      memory = fresh;
      notify();
    },
  };
}
