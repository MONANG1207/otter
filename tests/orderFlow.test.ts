import { expect, test } from 'vitest';
import { driveMs } from '../src/core/config';
import { createDb } from '../src/data/localRepository';
import { createRepository } from '../src/data/repository';
import { demoUserId } from '../src/data/seed';
import type { Photo, Slip } from '../src/data/models';
import { makeClock, mem } from './helpers';

const PATEL = demoUserId.factory;
const SHAKTI = demoUserId.recycler;
const MAA = 'user-recycler-maa';
const IMRAN = demoUserId.driver;
const ADMIN = demoUserId.admin;

const photo = (id = 'p1'): Photo => ({ id, src: '/samples/mixed.svg' });
const slip = (kg: number): Slip => ({ kg, photo: photo(`slip-${kg}`) });

function setup() {
  const clock = makeClock();
  const db = createDb({ storage: mem(), now: clock.now, random: () => 0.25 });
  const repo = createRepository(db, { storage: mem(), now: clock.now, random: () => 0.25 });
  return { clock, db, repo };
}

function flowTo(
  target: 'open' | 'offer_accepted' | 'funded' | 'driver_assigned' | 'delivered',
  opts: { w1?: number } = {},
) {
  const { clock, db, repo } = setup();
  const tomorrow = new Date(clock.now() + 86_400_000).toISOString().slice(0, 10);
  const listing = repo.postListing(PATEL, {
    grade: 'mixed',
    weightKg: 1000,
    photos: [photo()],
    address: 'Plot 42, Vatva GIDC',
    area: 'Vatva GIDC',
    date: tomorrow,
    slot: 'morning',
  });
  repo.decideListing(ADMIN, listing.id, true);
  if (target === 'open') {
    return { clock, db, repo, listingId: listing.id };
  }

  const offer = repo.sendOffer(SHAKTI, {
    listingId: listing.id,
    pricePerKgPaise: 3000,
    validity: '3h',
  });
  const ord = repo.acceptOffer(PATEL, offer.id);
  const order = () => db.get().orders.find((o) => o.id === ord.id)!;
  const user = (id: string) => db.get().users.find((u) => u.id === id)!;
  const payments = (type: string) =>
    db.get().payments.filter((p) => p.orderId === ord.id && p.type === type);
  const paid = (type: string) => payments(type).reduce((sum, p) => sum + p.amountPaise, 0);

  if (target === 'offer_accepted') {
    return { clock, db, repo, order, user, payments, paid, listingId: listing.id };
  }

  repo.payDeposit(SHAKTI, ord.id, 'upi');
  if (target === 'funded') {
    return { clock, db, repo, order, user, payments, paid, listingId: listing.id };
  }

  repo.acceptJob(IMRAN, ord.id);
  const driveToPickup = () => {
    repo.startDrive(IMRAN, ord.id);
    clock.advance(driveMs);
  };

  if (target === 'driver_assigned') {
    return { clock, db, repo, order, user, payments, paid, driveToPickup, listingId: listing.id };
  }

  driveToPickup();
  repo.enterPickupCode(IMRAN, ord.id, order().pickupCode!);
  repo.finishLoading(IMRAN, ord.id, [photo('l1'), photo('l2')], slip(opts.w1 ?? 1000));
  repo.startDrive(IMRAN, ord.id);
  clock.advance(driveMs);
  repo.enterDeliveryCode(IMRAN, ord.id, order().deliveryCode!);

  return { clock, db, repo, order, user, payments, paid, driveToPickup, listingId: listing.id };
}

test('demo path', () => {
  const { repo, order } = flowTo('delivered', { w1: 1000 });
  expect(order().id).toBe('SCR-1042');
  repo.submitCheck(SHAKTI, order().id, slip(1000), { ok: true });
  expect(order().status).toBe('settled');
  expect(order().settlement).toMatchObject({
    factoryPaise: 2910000,
    driverPaise: 150000,
    commissionPaise: 90000,
    refundPaise: 300000,
  });
  expect(order().events.map((e) => e.status)).toEqual([
    'offer_accepted',
    'funded',
    'driver_assigned',
    'at_pickup',
    'loaded',
    'in_transit',
    'delivered',
    'checking',
    'settled',
  ]);
});

test('960 kg is held, then admin settles', () => {
  const { repo, order, paid } = flowTo('delivered', { w1: 1000 });
  repo.submitCheck(SHAKTI, order().id, slip(960), { ok: true });
  expect(order().status).toBe('disputed');
  expect(paid('factory')).toBe(0);
  repo.decideWeight(ADMIN, order().id, 960);
  expect(order().settlement).toMatchObject({ factoryPaise: 2793600, refundPaise: 420000 });
});

test('paying twice makes one payment', () => {
  const { repo, order, payments } = flowTo('offer_accepted');
  repo.payDeposit(SHAKTI, order().id, 'upi');
  expect(() => repo.payDeposit(SHAKTI, order().id, 'upi')).toThrow('badTransition');
  expect(payments('deposit')).toHaveLength(1);
});

test('wrong code and early code are refused', () => {
  const { repo, order, driveToPickup } = flowTo('driver_assigned');
  expect(() => repo.enterPickupCode(IMRAN, order().id, order().pickupCode!)).toThrow('notArrived');
  driveToPickup!();
  expect(() => repo.enterPickupCode(IMRAN, order().id, 'xxxxxx')).toThrow('wrongCode');
  expect(order().status).toBe('driver_assigned');
});

test('heavier load needs the extra payment first', () => {
  const { repo, order } = flowTo('delivered', { w1: 1200 });
  repo.submitCheck(SHAKTI, order().id, slip(1200), { ok: true });
  expect(order()).toMatchObject({ status: 'checking', extraDuePaise: 300000 });
  repo.payExtra(SHAKTI, order().id);
  expect(order().status).toBe('settled');
});

test('cancel after a driver accepts costs 500 on the next payout', () => {
  const { repo, order, user, paid } = flowTo('driver_assigned');
  repo.cancelOrder(PATEL, order().id);
  expect(user(PATEL).pendingFeePaise).toBe(50000);
  expect(paid('refund')).toBe(3450000);
});

test('driver cancel gives new codes to the next driver', () => {
  const { repo, order } = flowTo('driver_assigned');
  repo.cancelJob(IMRAN, order().id);
  expect(order()).toMatchObject({ status: 'funded', driverId: undefined, pickupCode: undefined });
});

test('new price accepted and declined and invalid price', () => {
  const { repo, order } = flowTo('delivered', { w1: 1000 });
  expect(() =>
    repo.submitCheck(SHAKTI, order().id, slip(1000), {
      ok: false,
      reason: 'mixed',
      photo: photo('d1'),
      next: 'newPrice',
      pricePaise: 3000,
    }),
  ).toThrow('badPrice');

  repo.submitCheck(SHAKTI, order().id, slip(1000), {
    ok: false,
    reason: 'mixed',
    photo: photo('d1'),
    next: 'newPrice',
    pricePaise: 2500,
  });
  expect(order().status).toBe('checking');
  repo.answerNewPrice(PATEL, order().id, true);
  expect(order().status).toBe('settled');
  expect(order().settlement?.valuePaise).toBe(2500000);

  const flow2 = flowTo('delivered', { w1: 1000 });
  flow2.repo.submitCheck(SHAKTI, flow2.order().id, slip(1000), {
    ok: false,
    reason: 'mixed',
    photo: photo('d2'),
    next: 'newPrice',
    pricePaise: 2500,
  });
  flow2.repo.answerNewPrice(PATEL, flow2.order().id, false);
  expect(flow2.order().status).toBe('disputed');
});

test('return, recycler at fault vs factory at fault', () => {
  const f1 = flowTo('delivered', { w1: 1000 });
  f1.repo.submitCheck(SHAKTI, f1.order().id, slip(1000), {
    ok: false,
    reason: 'wrongType',
    photo: photo('r1'),
    next: 'return',
  });
  expect(f1.order().status).toBe('returning');
  f1.repo.decideReturn(ADMIN, f1.order().id, 'recycler');
  expect(f1.order().status).toBe('returned');
  expect(f1.paid('refund')).toBe(3450000 - 300000);

  const f2 = flowTo('delivered', { w1: 1000 });
  f2.repo.submitCheck(SHAKTI, f2.order().id, slip(1000), {
    ok: false,
    reason: 'wrongType',
    photo: photo('r2'),
    next: 'return',
  });
  f2.repo.decideReturn(ADMIN, f2.order().id, 'factory');
  expect(f2.paid('refund')).toBe(3450000);
  expect(f2.user(PATEL).pendingFeePaise).toBe(300000);
});

test('one offer accepted closes the others and expired offer throws', () => {
  const { clock, repo, db, listingId } = flowTo('open');
  const o1 = repo.sendOffer(SHAKTI, { listingId, pricePerKgPaise: 3000, validity: '1h' });
  const o2 = repo.sendOffer(MAA, { listingId, pricePerKgPaise: 2950, validity: '3h' });
  repo.acceptOffer(PATEL, o1.id);
  const offers = db.get().offers.filter((o) => o.listingId === listingId);
  expect(offers.find((o) => o.id === o1.id)?.status).toBe('accepted');
  expect(offers.find((o) => o.id === o2.id)?.status).toBe('closed');

  const f2 = flowTo('open');
  const exp = f2.repo.sendOffer(SHAKTI, { listingId: f2.listingId, pricePerKgPaise: 3000, validity: '1h' });
  f2.clock.advance(2 * 3600_000);
  expect(() => f2.repo.acceptOffer(PATEL, exp.id)).toThrow('offerExpired');
  void clock;
});

test('second active trip throws tripActive and heavy order throws tooHeavy', () => {
  const { repo } = flowTo('driver_assigned');
  const f2 = flowTo('funded');
  // Second funded order on same repo
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const l2 = repo.postListing(PATEL, {
    grade: 'mixed',
    weightKg: 1000,
    photos: [photo()],
    address: 'Vatva',
    area: 'Vatva GIDC',
    date: tomorrow,
    slot: 'morning',
  });
  repo.decideListing(ADMIN, l2.id, true);
  const of2 = repo.sendOffer(SHAKTI, { listingId: l2.id, pricePerKgPaise: 3000, validity: '3h' });
  const ord2 = repo.acceptOffer(PATEL, of2.id);
  repo.payDeposit(SHAKTI, ord2.id, 'upi');
  expect(() => repo.acceptJob(IMRAN, ord2.id)).toThrow('tripActive');
  expect(() => f2.repo.acceptJob(IMRAN, 'SCR-1039')).toThrow('tooHeavy');
});

test('wrong user paying deposit throws notYours', () => {
  const { repo, order } = flowTo('offer_accepted');
  expect(() => repo.payDeposit(MAA, order().id, 'upi')).toThrow('notYours');
});
