import { maxPostKg } from '../../core/config';
import { withinTolerance } from '../../core/money';
import { assertMove } from '../../core/orderRules';
import { driveProgress } from '../../core/trip';
import type { Db, Deps } from '../localRepository';
import { RepoError } from '../localRepository';
import type { DisputeReason, Photo, Slip } from '../models';
import {
  addNotif,
  finalizeSettlement,
  mustListing,
  mustOrder,
  mustUser,
  pushEvent,
} from './helpers';

export type CheckResult =
  | { ok: true }
  | { ok: false; reason: DisputeReason; photo: Photo; next: 'newPrice'; pricePaise: number }
  | { ok: false; reason: DisputeReason; photo: Photo; next: 'return' };

export function deliveryActions(db: Db, deps: Deps) {
  return {
    startDrive(driverId: string, orderId: string): void {
      const now = deps.now();
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        const order = mustOrder(s, orderId);
        if (order.driverId !== driverId) throw new RepoError('notYours');

        if (order.status === 'driver_assigned') {
          order.toPickupAt = order.toPickupAt ?? now;
          return;
        }
        if (order.status === 'loaded') {
          assertMove('loaded', 'in_transit', 'driver');
          order.status = 'in_transit';
          order.toDropAt = now;
          const listing = mustListing(s, order.listingId);
          listing.status = 'in_transit';
          pushEvent(order, 'in_transit', 'driver', driver.name, now);
          addNotif(
            s,
            order.recyclerId,
            'notif.inTransit',
            { orderId: order.id },
            `/recycler/orders/${order.id}`,
            now,
          );
          return;
        }
        throw new RepoError('badTransition');
      });
    },

    enterPickupCode(driverId: string, orderId: string, code: string): void {
      const now = deps.now();
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        const order = mustOrder(s, orderId);
        if (order.driverId !== driverId) throw new RepoError('notYours');
        assertMove(order.status, 'at_pickup', 'driver');
        if (order.toPickupAt === undefined || driveProgress(order.toPickupAt, now) < 1) {
          throw new RepoError('notArrived');
        }
        if (code.trim() !== order.pickupCode) throw new RepoError('wrongCode');

        order.status = 'at_pickup';
        const listing = mustListing(s, order.listingId);
        listing.status = 'at_pickup';
        pushEvent(order, 'at_pickup', 'driver', driver.name, now);
      });
    },

    finishLoading(driverId: string, orderId: string, photos: Photo[], slip: Slip): void {
      if (photos.length < 2) throw new RepoError('needTwoPhotos');
      if (!Number.isInteger(slip.kg) || slip.kg <= 0 || slip.kg > maxPostKg) {
        throw new RepoError('badWeight');
      }
      const now = deps.now();
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        const order = mustOrder(s, orderId);
        if (order.driverId !== driverId) throw new RepoError('notYours');
        assertMove(order.status, 'loaded', 'driver');

        order.status = 'loaded';
        order.loadingPhotos = photos;
        order.w1 = slip;
        const listing = mustListing(s, order.listingId);
        listing.status = 'loaded';
        pushEvent(order, 'loaded', 'driver', driver.name, now);
      });
    },

    enterDeliveryCode(driverId: string, orderId: string, code: string): void {
      const now = deps.now();
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        const order = mustOrder(s, orderId);
        if (order.driverId !== driverId) throw new RepoError('notYours');
        assertMove(order.status, 'delivered', 'driver');
        if (order.toDropAt === undefined || driveProgress(order.toDropAt, now) < 1) {
          throw new RepoError('notArrived');
        }
        if (code.trim() !== order.deliveryCode) throw new RepoError('wrongCode');

        order.status = 'delivered';
        const listing = mustListing(s, order.listingId);
        listing.status = 'delivered';
        pushEvent(order, 'delivered', 'driver', driver.name, now);
        addNotif(
          s,
          order.recyclerId,
          'notif.delivered',
          { orderId: order.id },
          `/recycler/orders/${order.id}/check`,
          now,
        );
      });
    },

    submitCheck(recyclerId: string, orderId: string, slip: Slip, result: CheckResult): void {
      if (!Number.isInteger(slip.kg) || slip.kg <= 0 || slip.kg > maxPostKg) {
        throw new RepoError('badWeight');
      }
      if (!result.ok && result.next === 'newPrice') {
        if (!Number.isInteger(result.pricePaise) || result.pricePaise <= 0) {
          throw new RepoError('badPrice');
        }
      }

      const now = deps.now();
      db.update((s) => {
        const recycler = mustUser(s, recyclerId, 'recycler');
        const order = mustOrder(s, orderId);
        if (order.recyclerId !== recyclerId) throw new RepoError('notYours');
        assertMove(order.status, 'checking', 'recycler');

        if (!result.ok && result.next === 'newPrice' && result.pricePaise >= order.pricePerKgPaise) {
          throw new RepoError('badPrice');
        }

        order.status = 'checking';
        order.w2 = slip;
        const listing = mustListing(s, order.listingId);
        listing.status = 'checking';
        pushEvent(order, 'checking', 'recycler', recycler.company, now);

        if (!result.ok) {
          s.disputes.push({
            orderId: order.id,
            reason: result.reason,
            photos: [result.photo],
          });

          if (result.next === 'return') {
            assertMove('checking', 'returning', 'recycler');
            order.status = 'returning';
            listing.status = 'returning';
            pushEvent(order, 'returning', 'recycler', recycler.company, now);
            addNotif(
              s,
              order.factoryId,
              'notif.loadReturning',
              { orderId: order.id },
              `/factory/orders/${order.id}`,
              now,
            );
            return;
          }

          order.proposedPricePaise = result.pricePaise;
          addNotif(
            s,
            order.factoryId,
            'notif.newPriceProposed',
            { orderId: order.id },
            `/factory/orders/${order.id}`,
            now,
          );
          return;
        }

        const w1Kg = order.w1?.kg ?? slip.kg;
        if (withinTolerance(w1Kg, slip.kg)) {
          finalizeSettlement(s, order, slip.kg, order.pricePerKgPaise, 'recycler', recycler.company, now);
          return;
        }

        assertMove('checking', 'disputed', 'recycler');
        order.status = 'disputed';
        listing.status = 'disputed';
        s.disputes.push({
          orderId: order.id,
          reason: 'weight',
          photos: [slip.photo],
        });
        pushEvent(order, 'disputed', 'recycler', recycler.company, now);
      });
    },

    payExtra(recyclerId: string, orderId: string): void {
      const now = deps.now();
      db.update((s) => {
        const recycler = mustUser(s, recyclerId, 'recycler');
        const order = mustOrder(s, orderId);
        if (order.recyclerId !== recyclerId) throw new RepoError('notYours');
        if (order.extraDuePaise <= 0 || !order.settlement || order.acceptedKg === undefined) {
          throw new RepoError('badTransition');
        }

        const paidAmount = order.extraDuePaise;
        s.payments.push({
          id: `pay-extra-${order.id}-${now}`,
          orderId: order.id,
          type: 'extra',
          amountPaise: paidAmount,
          userId: recyclerId,
          status: 'paid',
          at: now,
        });
        order.depositPaise += paidAmount;
        order.extraDuePaise = 0;

        // Finish settlement using the actor who decided the settlement
        const lastEvent = order.events[order.events.length - 1];
        const actor = lastEvent?.actor ?? 'recycler';
        const actorName = lastEvent?.actorName ?? recycler.company;
        const price = order.proposedPricePaise ?? order.pricePerKgPaise;
        finalizeSettlement(s, order, order.acceptedKg, price, actor, actorName, now);
      });
    },

    answerNewPrice(factoryId: string, orderId: string, accept: boolean): void {
      const now = deps.now();
      db.update((s) => {
        const factory = mustUser(s, factoryId, 'factory');
        const order = mustOrder(s, orderId);
        if (order.factoryId !== factoryId) throw new RepoError('notYours');
        if (order.status !== 'checking' || order.proposedPricePaise === undefined) {
          throw new RepoError('badTransition');
        }

        if (accept) {
          const acceptedKg = order.w2?.kg ?? order.w1?.kg ?? order.estimatedKg;
          finalizeSettlement(s, order, acceptedKg, order.proposedPricePaise, 'factory', factory.name, now);
          return;
        }

        assertMove('checking', 'disputed', 'factory');
        order.status = 'disputed';
        const listing = mustListing(s, order.listingId);
        listing.status = 'disputed';
        pushEvent(order, 'disputed', 'factory', factory.name, now);
      });
    },

    decideWeight(adminId: string, orderId: string, acceptedKg: number): void {
      if (!Number.isInteger(acceptedKg) || acceptedKg <= 0 || acceptedKg > maxPostKg) {
        throw new RepoError('badWeight');
      }
      const now = deps.now();
      db.update((s) => {
        const admin = mustUser(s, adminId, 'admin');
        const order = mustOrder(s, orderId);
        if (order.status !== 'disputed') throw new RepoError('badTransition');

        const dispute = s.disputes.find((d) => d.orderId === order.id);
        if (dispute) dispute.decision = `Accepted ${acceptedKg} kg`;

        const price = order.proposedPricePaise ?? order.pricePerKgPaise;
        finalizeSettlement(s, order, acceptedKg, price, 'admin', admin.name, now);
      });
    },

    decideReturn(adminId: string, orderId: string, fault: 'factory' | 'recycler'): void {
      const now = deps.now();
      db.update((s) => {
        const admin = mustUser(s, adminId, 'admin');
        const order = mustOrder(s, orderId);
        assertMove(order.status, 'returned', 'admin');

        order.status = 'returned';
        const listing = mustListing(s, order.listingId);
        listing.status = 'returned';
        pushEvent(order, 'returned', 'admin', admin.name, now);

        const dispute = s.disputes.find((d) => d.orderId === order.id);
        if (dispute) dispute.decision = `Returned (${fault} at fault)`;

        const twoWayFare = order.farePaise * 2;
        if (order.driverId) {
          s.payments.push({
            id: `pay-drv-ret-${order.id}-${now}`,
            orderId: order.id,
            type: 'driver',
            amountPaise: twoWayFare,
            userId: order.driverId,
            status: 'paid',
            at: now,
          });
        }

        const refundAmount =
          fault === 'recycler' ? Math.max(0, order.depositPaise - twoWayFare) : order.depositPaise;
        if (refundAmount > 0) {
          s.payments.push({
            id: `pay-ref-ret-${order.id}-${now}`,
            orderId: order.id,
            type: 'refund',
            amountPaise: refundAmount,
            userId: order.recyclerId,
            status: 'paid',
            at: now,
          });
        }

        if (fault === 'factory') {
          const factory = mustUser(s, order.factoryId, 'factory');
          factory.pendingFeePaise += twoWayFare;
        }
      });
    },
  };
}
