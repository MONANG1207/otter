import { expect, test } from 'vitest';
import { depositFor, fareFor, settle, vehicleFor, withinTolerance } from '../src/core/money';

test.each([
  [1000, 30000, 900, 29100, 31500, 3000],
  [980, 29400, 882, 28518, 30900, 3600],
  [960, 28800, 864, 27936, 30300, 4200],
])('settles %i kg', (kg, value, com, fac, cost, refund) => {
  const farePaise = fareFor('Tempo', 12);
  const depositPaise = depositFor(1000, 3000, farePaise);
  expect(farePaise).toBe(150000);
  expect(depositPaise).toBe(3450000);
  const s = settle({ kg, pricePaise: 3000, farePaise, depositPaise });
  expect([s.valuePaise, s.commissionPaise, s.factoryPaise, s.finalCostPaise, s.refundPaise]).toEqual(
    [value, com, fac, cost, refund].map((r) => r * 100),
  );
  expect(Object.values(s).every(Number.isInteger)).toBe(true);
});

test('deposit too small', () => {
  const s = settle({ kg: 1200, pricePaise: 3000, farePaise: 150000, depositPaise: 3450000 });
  expect(s.extraDuePaise).toBe(300000);
  expect(s.refundPaise).toBe(0);
});

test('tolerance', () => {
  expect(withinTolerance(1000, 980)).toBe(true);
  expect(withinTolerance(1000, 979)).toBe(false);
  expect(withinTolerance(10000, 9950)).toBe(true);
  expect(withinTolerance(10000, 10051)).toBe(false);
});

test('vehicle', () => {
  expect([1500, 1501, 25000, 25001].map(vehicleFor)).toEqual(['Tempo', 'Truck', 'Trailer', null]);
});
