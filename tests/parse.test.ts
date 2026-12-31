import { expect, test } from 'vitest';
import { formatKg, formatMoney } from '../src/core/format';
import { isValidGst, isValidIfsc, isValidMobile, parsePricePaise, parseWeightKg } from '../src/core/parse';

test.each([
  ['1,000', 'kg', 1000],
  ['1.5', 't', 1500],
  ['25000', 'kg', 25000],
] as const)('weight %s %s', (t, u, value) => {
  expect(parseWeightKg(t, u)).toEqual({ ok: true, value });
});

test.each(['', '0', '-5', '1e9', 'abc', '25001', '10.5'])('bad weight %s', (t) => {
  expect(parseWeightKg(t, 'kg').ok).toBe(false);
});

test('price', () => {
  expect(parsePricePaise('29.50')).toEqual({ ok: true, value: 2950 });
  for (const t of ['0', '-5', '1e9', '29.505', '']) {
    expect(parsePricePaise(t).ok).toBe(false);
  }
});

test('mobile accepts seeded and normal numbers', () => {
  expect(['0000000001', '9812345612', '1234567890', '98123'].map(isValidMobile)).toEqual([
    true,
    true,
    false,
    false,
  ]);
});

test('gst and ifsc', () => {
  expect(isValidGst('24AABCU9603R1ZM')).toBe(true);
  expect(isValidGst('bad')).toBe(false);
  expect(isValidIfsc('SBIN0001234')).toBe(true);
  expect(isValidIfsc('SBIN1001234')).toBe(false);
});

test('format', () => {
  expect(formatMoney(15000000)).toBe('₹1,50,000');
  expect(formatMoney(2950)).toBe('₹29.50');
  expect(formatKg(1000)).toBe('1,000 kg');
});
