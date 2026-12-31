import { expect, test } from 'vitest';
import { createSeed } from '../src/data/seed';

const NOW = 1_770_000_000_000;

test('seed', () => {
  const s = createSeed(NOW);
  expect(s.nextOrderNo).toBe(1042);
  expect(s.orders.filter((o) => o.status === 'settled')).toHaveLength(1);
  expect(s.users.filter((u) => u.status === 'pending' && u.role === 'recycler')).toHaveLength(1);
  expect(s.users.every((u) => /^00000\d{5}$/.test(u.phone))).toBe(true);
  expect(
    s.orders
      .filter((o) => o.status === 'funded')
      .map((o) => o.vehicle)
      .sort(),
  ).toEqual(['Trailer', 'Truck']);
});
