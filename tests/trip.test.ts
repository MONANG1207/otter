import { expect, test } from 'vitest';
import { driveProgress, etaMinutes } from '../src/core/trip';

test('drive', () => {
  expect(driveProgress(0, 4000)).toBe(0.5);
  expect(driveProgress(0, 999999)).toBe(1);
  expect(driveProgress(5000, 0)).toBe(0);
  expect([etaMinutes(12, 0), etaMinutes(12, 0.5), etaMinutes(12, 1)]).toEqual([12, 6, 0]);
});
