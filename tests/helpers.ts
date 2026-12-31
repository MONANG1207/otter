export interface MockStorage extends Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  failNextSet: boolean;
  data: Record<string, string>;
}

export function mem(initial: Record<string, string> = {}): MockStorage {
  const data: Record<string, string> = { ...initial };
  const store: MockStorage = {
    failNextSet: false,
    data,
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key: string, value: string) {
      if (store.failNextSet) {
        store.failNextSet = false;
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      data[key] = value;
    },
    removeItem(key: string) {
      delete data[key];
    },
  };
  return store;
}

export const throwingStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = {
  getItem() {
    throw new Error('SecurityError');
  },
  setItem() {
    throw new Error('SecurityError');
  },
  removeItem() {
    throw new Error('SecurityError');
  },
};

export function makeClock(start = 1_770_000_000_000) {
  let current = start;
  return {
    now: () => current,
    advance: (ms: number) => {
      current += ms;
    },
  };
}
