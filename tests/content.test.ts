import { expect, test } from 'vitest';
import { type Job, applicationMail, visibleJobs } from '../src/content/jobs';

const job = (patch: Partial<Job>): Job => ({
  id: 'field-sales-executive',
  open: true,
  location: 'Ahmedabad',
  type: 'Full-time',
  salary: '₹18,000 – ₹25,000',
  experience: '1+ years',
  lastDate: '2027-01-31',
  ...patch,
});

test('only open jobs with a location and a future last date', () => {
  expect(
    visibleJobs(
      [job({}), job({ open: false }), job({ location: '' }), job({ lastDate: '2020-01-01' })],
      '2026-12-31',
    ),
  ).toHaveLength(1);
});

test('mail link is safely encoded', () => {
  const url = applicationMail('jobs@example.com', 'Driver & Ops', {
    name: 'A & B',
    mobile: '9812345612',
    city: '',
    years: '2',
    why: 'x\n&bcc=evil@example.com',
  });
  expect(url.startsWith('mailto:jobs@example.com?subject=')).toBe(true);
  expect(url).not.toMatch(/&bcc=/i);
  expect(new URL(url).searchParams.get('body')).toContain('A & B');
});
