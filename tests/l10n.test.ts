import { expect, test } from 'vitest';
import en from '../src/l10n/en.json';
import hi from '../src/l10n/hi.json';
import gu from '../src/l10n/gu.json';

const flat = (o: object, p = ''): Record<string, string> =>
  Object.entries(o).reduce<Record<string, string>>(
    (r, [k, v]) => (typeof v === 'string' ? { ...r, [p + k]: v } : { ...r, ...flat(v as object, `${p}${k}.`) }),
    {},
  );

const vars = (s: string) => (s.match(/{{\w+}}/g) ?? []).sort();

test.each([
  ['hi', hi],
  ['gu', gu],
])('%s matches en', (_n, lang) => {
  const e = flat(en);
  const l = flat(lang);
  expect(Object.keys(l).sort()).toEqual(Object.keys(e).sort());
  for (const k of Object.keys(e)) {
    expect(l[k].trim(), k).not.toBe('');
    expect(vars(l[k]), k).toEqual(vars(e[k]));
  }
});

test('core strings', () => {
  expect(en.core.sellScrap).toBe('Sell scrap');
  expect(hi.core.sellScrap).toBe('कबाड़ बेचें');
  expect(gu.core.sellScrap).toBe('ભંગાર વેચો');
});
