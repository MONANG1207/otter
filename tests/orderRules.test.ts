import { expect, test } from 'vitest';
import { ACTORS, ALLOWED, STATUSES, assertMove, canMove } from '../src/core/orderRules';

test('only the §5 moves are allowed', () => {
  const key = (r: readonly string[]) => r.join('>');
  const allowed = new Set(ALLOWED.map(key));
  for (const f of STATUSES) {
    for (const t of STATUSES) {
      for (const a of ACTORS) {
        expect(canMove(f, t, a), key([f, t, a])).toBe(allowed.has(key([f, t, a])));
      }
    }
  }
});

test('bad move throws', () => {
  expect(() => assertMove('open', 'settled', 'factory')).toThrow('badTransition');
});
