import { expect, test } from 'vitest';
import { RepoError, createDb } from '../src/data/localRepository';
import { makeClock, mem, throwingStorage } from './helpers';

test('second tab never overwrites newer data', () => {
  const storage = mem();
  const clock = makeClock();
  const deps = { storage, now: clock.now, random: () => 0.5 };
  const a = createDb(deps);
  const b = createDb(deps);
  a.update((s) => {
    s.users[0].name = 'A';
  });
  b.update((s) => {
    s.users[1].name = 'B';
  });
  a.syncFromStorage();
  expect([a.get().users[0].name, a.get().users[1].name]).toEqual(['A', 'B']);
});

test('failed action changes nothing', () => {
  const clock = makeClock();
  const db = createDb({ storage: mem(), now: clock.now, random: () => 0.5 });
  const before = JSON.stringify(db.get());
  expect(() =>
    db.update((s) => {
      s.users[0].name = 'X';
      throw new RepoError('nope');
    }),
  ).toThrow();
  expect(JSON.stringify(db.get())).toBe(before);
});

test.each(['{broken', '{"version":0}', 'null'])('bad saved data %s starts from seed', (raw) => {
  const storage = mem({ 'otter.db': raw });
  const clock = makeClock();
  const db = createDb({ storage, now: clock.now, random: () => 0.5 });
  expect(db.startNotice).toBe('resetBadData');
  expect(db.get().users.length).toBeGreaterThan(0);
});

test('blocked storage still works in memory', () => {
  const clock = makeClock();
  const db = createDb({ storage: throwingStorage, now: clock.now, random: () => 0.5 });
  expect(db.startNotice).toBe('storageBlocked');
  db.update((s) => {
    s.users[0].name = 'X';
  });
  expect(db.get().users[0].name).toBe('X');
});

test('full storage reports and keeps old data', () => {
  const storage = mem();
  const clock = makeClock();
  const db = createDb({ storage, now: clock.now, random: () => 0.5 });
  storage.failNextSet = true;
  expect(() =>
    db.update((s) => {
      s.users[0].name = 'X';
    }),
  ).toThrow(expect.objectContaining({ code: 'storageFull' }));
  expect(db.get().users[0].name).not.toBe('X');
});
