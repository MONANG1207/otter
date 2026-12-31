import { distanceKm } from '../../core/areas';
import { maxPostKg, maxPricePerKgRupees } from '../../core/config';
import { depositFor, fareFor, vehicleFor } from '../../core/money';
import { assertMove } from '../../core/orderRules';
import type { Db, Deps } from '../localRepository';
import { RepoError } from '../localRepository';
import type { Area, Draft, Grade, Listing, Offer, Order, Photo, Slot } from '../models';
import { queueSimOffers } from './events';
import { addNotif, mustListing, mustUser, pushEvent, todayIso } from './helpers';

export type ListingInput = {
  grade: Grade;
  weightKg: number;
  photos: Photo[];
  address: string;
  area: Area;
  date: string;
  slot: Slot;
  expectedPricePaise?: number;
};

export function listingActions(db: Db, deps: Deps) {
  return {
    saveDraft(userId: string, draft: Draft | null): void {
      db.update((s) => {
        if (draft === null) {
          delete s.drafts[userId];
        } else {
          s.drafts[userId] = draft;
        }
      });
    },

    postListing(factoryId: string, input: ListingInput): Listing {
      if (input.photos.length < 1) throw new RepoError('noPhoto');
      if (!Number.isInteger(input.weightKg) || input.weightKg <= 0 || input.weightKg > maxPostKg) {
        throw new RepoError('badWeight');
      }
      const now = deps.now();
      if (input.date < todayIso(now)) throw new RepoError('pastDate');

      return db.update((s) => {
        mustUser(s, factoryId, 'factory');
        assertMove('draft', 'under_review', 'factory');
        const listing: Listing = {
          id: `LST-${now}-${s.listings.length + 1}`,
          factoryId,
          material: 'steel',
          grade: input.grade,
          weightKg: input.weightKg,
          photos: input.photos,
          address: input.address.trim(),
          area: input.area,
          date: input.date,
          slot: input.slot,
          status: 'under_review',
          expectedPricePaise: input.expectedPricePaise,
          createdAt: now,
        };
        s.listings.push(listing);
        delete s.drafts[factoryId];
        return listing;
      });
    },

    editListing(
      factoryId: string,
      listingId: string,
      patch: { expectedPricePaise?: number; date: string; slot: Slot },
    ): void {
      const now = deps.now();
      if (patch.date < todayIso(now)) throw new RepoError('pastDate');
      db.update((s) => {
        mustUser(s, factoryId, 'factory');
        const listing = mustListing(s, listingId);
        if (listing.factoryId !== factoryId) throw new RepoError('notYours');
        if (listing.status !== 'open') throw new RepoError('badTransition');
        listing.expectedPricePaise = patch.expectedPricePaise;
        listing.date = patch.date;
        listing.slot = patch.slot;

        const hasLiveOffer = s.offers.some(
          (o) => o.listingId === listing.id && o.status === 'sent' && o.validUntil > now,
        );
        if (!hasLiveOffer) {
          queueSimOffers(s, listing.id, now, deps.random);
        }
      });
    },

    decideListing(
      adminId: string,
      listingId: string,
      approve: boolean,
      reason?: 'photoUnclear' | 'banned',
    ): void {
      const now = deps.now();
      db.update((s) => {
        mustUser(s, adminId, 'admin');
        const listing = mustListing(s, listingId);
        const nextStatus = approve ? 'open' : 'rejected';
        assertMove(listing.status, nextStatus, 'admin');
        listing.status = nextStatus;
        listing.rejectReason = approve ? undefined : reason;

        if (approve) {
          queueSimOffers(s, listing.id, now, deps.random);
          addNotif(
            s,
            listing.factoryId,
            'notif.listingApproved',
            { listingId: listing.id },
            `/factory/offers/${listing.id}`,
            now,
          );
        } else {
          addNotif(
            s,
            listing.factoryId,
            'notif.listingRejected',
            { listingId: listing.id },
            '/factory',
            now,
          );
        }
      });
    },

    cancelListing(factoryId: string, listingId: string): void {
      const now = deps.now();
      db.update((s) => {
        mustUser(s, factoryId, 'factory');
        const listing = mustListing(s, listingId);
        if (listing.factoryId !== factoryId) throw new RepoError('notYours');
        assertMove(listing.status, 'cancelled', 'factory');
        listing.status = 'cancelled';
        s.timed = s.timed.filter((t) => t.listingId !== listing.id);
        for (const o of s.offers) {
          if (o.listingId === listing.id && o.status === 'sent') o.status = 'closed';
        }
        addNotif(s, factoryId, 'notif.listingCancelled', { listingId: listing.id }, '/factory', now);
      });
    },

    sendOffer(
      recyclerId: string,
      input: { listingId: string; pricePerKgPaise: number; validity: '1h' | '3h' | 'tomorrow' },
    ): Offer {
      if (
        !Number.isInteger(input.pricePerKgPaise) ||
        input.pricePerKgPaise <= 0 ||
        input.pricePerKgPaise > maxPricePerKgRupees * 100
      ) {
        throw new RepoError('badPrice');
      }
      const now = deps.now();
      const durationMs =
        input.validity === '1h' ? 3600_000 : input.validity === '3h' ? 3 * 3600_000 : 24 * 3600_000;

      return db.update((s) => {
        const recycler = mustUser(s, recyclerId, 'recycler');
        const listing = mustListing(s, input.listingId);
        if (listing.status !== 'open') throw new RepoError('badTransition');

        const offer: Offer = {
          id: `OFR-${now}-${s.offers.length + 1}`,
          listingId: listing.id,
          recyclerId: recycler.id,
          pricePerKgPaise: input.pricePerKgPaise,
          validUntil: now + durationMs,
          status: 'sent',
        };
        s.offers.push(offer);
        addNotif(
          s,
          listing.factoryId,
          'notif.newOffer',
          { company: recycler.company },
          `/factory/offers/${listing.id}`,
          now,
        );
        return offer;
      });
    },

    acceptOffer(factoryId: string, offerId: string): Order {
      const now = deps.now();
      return db.update((s) => {
        const factory = mustUser(s, factoryId, 'factory');
        const offer = s.offers.find((o) => o.id === offerId);
        if (!offer) throw new RepoError('offerNotFound');
        if (offer.status !== 'sent') throw new RepoError('badTransition');
        if (offer.validUntil <= now) throw new RepoError('offerExpired');

        const listing = mustListing(s, offer.listingId);
        if (listing.factoryId !== factoryId) throw new RepoError('notYours');
        assertMove(listing.status, 'offer_accepted', 'factory');

        const recycler = mustUser(s, offer.recyclerId, 'recycler');
        const vehicle = vehicleFor(listing.weightKg);
        if (!vehicle) throw new RepoError('badWeight');

        const km = distanceKm(listing.area, recycler.area);
        const farePaise = fareFor(vehicle, km);
        const depositPaise = depositFor(listing.weightKg, offer.pricePerKgPaise, farePaise);

        listing.status = 'offer_accepted';
        for (const o of s.offers) {
          if (o.listingId === listing.id) {
            o.status = o.id === offer.id ? 'accepted' : 'closed';
          }
        }
        s.timed = s.timed.filter((t) => t.listingId !== listing.id);

        const orderId = `SCR-${s.nextOrderNo}`;
        s.nextOrderNo += 1;

        const order: Order = {
          id: orderId,
          listingId: listing.id,
          offerId: offer.id,
          factoryId: listing.factoryId,
          recyclerId: offer.recyclerId,
          status: 'offer_accepted',
          km,
          vehicle,
          pricePerKgPaise: offer.pricePerKgPaise,
          estimatedKg: listing.weightKg,
          farePaise,
          depositPaise,
          loadingPhotos: [],
          documentsAttached: false,
          extraDuePaise: 0,
          events: [],
        };
        pushEvent(order, 'offer_accepted', 'factory', factory.name, now);
        s.orders.push(order);

        addNotif(
          s,
          recycler.id,
          'notif.offerAccepted',
          { orderId: order.id },
          `/recycler/orders/${order.id}/pay`,
          now,
        );
        return order;
      });
    },
  };
}
