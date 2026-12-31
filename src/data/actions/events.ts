import { offerDelayMs } from '../../core/config';
import type { Db, Deps } from '../localRepository';
import type { DbState, Offer } from '../models';
import { demoUserId } from '../seed';
import { addNotif } from './helpers';

const SIM_RECYCLERS: readonly { recyclerId: string; pricePerKgPaise: number }[] = [
  { recyclerId: demoUserId.recycler, pricePerKgPaise: 3000 },
  { recyclerId: 'user-recycler-maa', pricePerKgPaise: 2950 },
  { recyclerId: 'user-recycler-green', pricePerKgPaise: 2875 },
];

export function queueSimOffers(
  s: DbState,
  listingId: string,
  now: number,
  random: () => number,
): void {
  const span = offerDelayMs.max - offerDelayMs.min;
  for (const sim of SIM_RECYCLERS) {
    const alreadyQueued = s.timed.some(
      (t) => t.listingId === listingId && t.recyclerId === sim.recyclerId,
    );
    if (alreadyQueued) continue;

    const delay = offerDelayMs.min + Math.round(random() * span);
    s.timed.push({
      id: `sim-${listingId}-${sim.recyclerId}-${now}`,
      dueAt: now + delay,
      kind: 'simOffer',
      listingId,
      recyclerId: sim.recyclerId,
      pricePerKgPaise: sim.pricePerKgPaise,
    });
  }
}

export function tickState(s: DbState, now: number): boolean {
  const due = s.timed.filter((t) => t.dueAt <= now);
  if (due.length === 0) return false;

  s.timed = s.timed.filter((t) => t.dueAt > now);

  for (const ev of due) {
    if (ev.kind !== 'simOffer') continue;
    const listing = s.listings.find((l) => l.id === ev.listingId);
    if (!listing || listing.status !== 'open') continue;

    const recycler = s.users.find((u) => u.id === ev.recyclerId);
    if (!recycler) continue;

    const offer: Offer = {
      id: `OFR-SIM-${ev.dueAt}-${s.offers.length + 1}`,
      listingId: listing.id,
      recyclerId: ev.recyclerId,
      pricePerKgPaise: ev.pricePerKgPaise,
      validUntil: ev.dueAt + 3 * 3600_000,
      status: 'sent',
    };
    s.offers.push(offer);
    addNotif(
      s,
      listing.factoryId,
      'notif.newOffer',
      { company: recycler.company },
      `/factory/offers/${listing.id}`,
      ev.dueAt,
    );
  }
  return true;
}

export function eventActions(db: Db, deps: Deps) {
  return {
    tick(): void {
      const now = deps.now();
      const hasDue = db.get().timed.some((t) => t.dueAt <= now);
      if (!hasDue) return;
      db.update((s) => {
        tickState(s, deps.now());
      });
    },

    nextDueAt(): number | null {
      const timed = db.get().timed;
      if (timed.length === 0) return null;
      return Math.min(...timed.map((t) => t.dueAt));
    },
  };
}
