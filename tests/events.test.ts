import { expect, test } from 'vitest';
import { createDb } from '../src/data/localRepository';
import { createRepository } from '../src/data/repository';
import { demoUserId } from '../src/data/seed';
import { makeClock, mem } from './helpers';

const PATEL = demoUserId.factory;
const ADMIN = demoUserId.admin;

function twoTabsWithOpenListing() {
  const clock = makeClock();
  const storage = mem();
  const deps = { storage, now: clock.now, random: () => 0.5 };
  const dbA = createDb(deps);
  const dbB = createDb(deps);
  const repoA = createRepository(dbA, deps);
  const repoB = createRepository(dbB, deps);

  const tomorrow = new Date(clock.now() + 86_400_000).toISOString().slice(0, 10);
  const listing = repoA.postListing(PATEL, {
    grade: 'mixed',
    weightKg: 1000,
    photos: [{ id: 'p1', src: '/samples/mixed.svg' }],
    address: 'Plot 42, Vatva',
    area: 'Vatva GIDC',
    date: tomorrow,
    slot: 'morning',
  });
  repoA.decideListing(ADMIN, listing.id, true);
  dbB.syncFromStorage();

  const offers = () => dbA.get().offers.filter((o) => o.listingId === listing.id);
  return { clock, dbA, dbB, repoA, repoB, listingId: listing.id, offers };
}

test('offers arrive once, even with two tabs', () => {
  const { clock, repoA, repoB, offers } = twoTabsWithOpenListing();
  clock.advance(4999);
  repoA.tick();
  expect(offers()).toHaveLength(0);
  clock.advance(5001);
  repoA.tick();
  repoB.tick();
  repoA.tick();
  expect(offers().map((o) => o.pricePerKgPaise).sort()).toEqual([2875, 2950, 3000]);
});

test('after a long sleep offers exist but are expired', () => {
  const { clock, repoA, offers } = twoTabsWithOpenListing();
  clock.advance(10 * 3600_000);
  repoA.tick();
  expect(offers()).toHaveLength(3);
  expect(() => repoA.acceptOffer(PATEL, offers()[0].id)).toThrow('offerExpired');
});

test('a cancelled listing gets no offers', () => {
  const { clock, repoA, offers, listingId } = twoTabsWithOpenListing();
  repoA.cancelListing(PATEL, listingId);
  clock.advance(10_000);
  repoA.tick();
  expect(offers()).toHaveLength(0);
});

test('editListing queues offers again when all expired', () => {
  const { clock, repoA, offers, listingId } = twoTabsWithOpenListing();
  clock.advance(10 * 3600_000);
  repoA.tick();
  expect(offers()).toHaveLength(3);

  const tomorrow = new Date(clock.now() + 86_400_000).toISOString().slice(0, 10);
  repoA.editListing(PATEL, listingId, { date: tomorrow, slot: 'afternoon', expectedPricePaise: 3100 });
  clock.advance(10_000);
  repoA.tick();
  expect(offers()).toHaveLength(6);
});
