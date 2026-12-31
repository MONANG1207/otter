import { expect, test } from 'vitest';
import type { User } from '../src/data/models';
import { createSeed, demoUserId } from '../src/data/seed';
import { resolveRoute, safeNext } from '../src/features/shared/layout/guard';

const seed = createSeed(1_770_000_000_000);
const PATEL_USER: User = seed.users.find((u) => u.id === demoUserId.factory)!;
const PENDING_USER: User = seed.users.find((u) => u.status === 'pending')!;

test.each([
  ['/', null, null, 'show'],
  ['/factory/orders', null, 'en', { go: '/login?next=%2Ffactory%2Forders' }],
  ['/login', null, null, { go: '/start?next=%2Flogin' }],
  ['/role', null, 'en', { go: '/login' }],
  ['/driver', PATEL_USER, 'en', { go: '/factory' }],
  ['/nope', PATEL_USER, 'en', { go: '/factory' }],
  ['/nope', null, 'en', { go: '/' }],
  ['/factory', PENDING_USER, 'en', { go: '/waiting' }],
  ['/login', PATEL_USER, 'en', { go: '/factory' }],
  ['/careers', PATEL_USER, 'en', 'show'],
] as const)('%s', (path, user, lang, want) => {
  expect(resolveRoute(path, user, lang)).toEqual(want);
});

test('next cannot leave the site', () => {
  expect(safeNext('https://evil.example')).toBe('/');
  expect(safeNext('//evil.example')).toBe('/');
  expect(safeNext('/factory/orders')).toBe('/factory/orders');
});
