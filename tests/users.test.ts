import { expect, test } from 'vitest';
import { demoOtp } from '../src/core/config';
import { createDb } from '../src/data/localRepository';
import { createRepository } from '../src/data/repository';
import { demoUserId } from '../src/data/seed';
import { makeClock, mem } from './helpers';

test('new number signup and admin approval', () => {
  const clock = makeClock();
  const storage = mem();
  const db = createDb({ storage, now: clock.now, random: () => 0.5 });
  const repo = createRepository(db, { storage, now: clock.now, random: () => 0.5 });

  expect(repo.requestLogin('9812345612')).toEqual({ known: false });
  expect(repo.login('9812345612', demoOtp)).toEqual({ userId: null });

  const user = repo.signup('factory', {
    name: 'Vikram Mehta',
    company: 'Mehta Steels',
    phone: '9812345612',
    language: 'en',
    area: 'Vatva GIDC',
    address: 'Plot 7, Vatva',
    gst: '24AABCM1234A1Z5',
    bank: { holder: 'Mehta Steels', account: '1122334455', ifsc: 'SBIN0001234' },
    documents: [],
  });
  expect(user.status).toBe('pending');

  repo.decideUser(demoUserId.admin, user.id, true);
  expect(repo.login('9812345612', demoOtp)).toEqual({ userId: user.id });
});

test('wrong otp throws wrongOtp', () => {
  const clock = makeClock();
  const storage = mem();
  const db = createDb({ storage, now: clock.now, random: () => 0.5 });
  const repo = createRepository(db, { storage, now: clock.now, random: () => 0.5 });

  expect(() => repo.login('0000000001', '999999')).toThrow('wrongOtp');
});
