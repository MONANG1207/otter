import { maxPostKg, maxPricePerKgRupees } from './config';

export type Parsed = { ok: true; value: number } | { ok: false; error: string };

const NUMBER_PATTERN = /^\d+(?:,\d+)*(?:\.\d+)?$/;

function cleanNumericString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || !NUMBER_PATTERN.test(trimmed)) return null;
  return trimmed.replace(/,/g, '');
}

export function parseWeightKg(text: string, unit: 'kg' | 't'): Parsed {
  const clean = cleanNumericString(text);
  if (!clean) return { ok: false, error: 'invalidWeight' };

  const num = Number(clean);
  if (!Number.isFinite(num) || num <= 0) return { ok: false, error: 'invalidWeight' };

  if (unit === 'kg') {
    if (!Number.isInteger(num)) return { ok: false, error: 'weightWholeKg' };
    if (num > maxPostKg) return { ok: false, error: 'weightTooHigh' };
    return { ok: true, value: num };
  }

  const kg = Math.round(num * 1000);
  if (Math.abs(num * 1000 - kg) > 1e-6) return { ok: false, error: 'weightWholeKg' };
  if (kg <= 0) return { ok: false, error: 'invalidWeight' };
  if (kg > maxPostKg) return { ok: false, error: 'weightTooHigh' };
  return { ok: true, value: kg };
}

export function parsePricePaise(text: string): Parsed {
  const clean = cleanNumericString(text);
  if (!clean) return { ok: false, error: 'invalidPrice' };

  const dotIdx = clean.indexOf('.');
  if (dotIdx !== -1 && clean.length - dotIdx - 1 > 2) {
    return { ok: false, error: 'invalidPrice' };
  }

  const num = Number(clean);
  if (!Number.isFinite(num) || num <= 0 || num > maxPricePerKgRupees) {
    return { ok: false, error: 'invalidPrice' };
  }

  return { ok: true, value: Math.round(num * 100) };
}

export function isValidMobile(s: string): boolean {
  const digits = s.replace(/\s+/g, '');
  if (/^00000\d{5}$/.test(digits)) return true;
  return /^[6-9]\d{9}$/.test(digits);
}

export function isValidGst(s: string): boolean {
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s.trim().toUpperCase());
}

export function isValidIfsc(s: string): boolean {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s.trim().toUpperCase());
}
