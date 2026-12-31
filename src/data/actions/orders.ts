import { cancellationFeeRupees, fares } from '../../core/config';
import { assertMove } from '../../core/orderRules';
import type { Db, Deps } from '../localRepository';
import { RepoError } from '../localRepository';
import { addNotif, genCode, mustListing, mustOrder, mustUser, pushEvent } from './helpers';

const ACTIVE_DRIVER_STATUSES = new Set([
  'driver_assigned',
  'at_pickup',
  'loaded',
  'in_transit',
]);

export function orderActions(db: Db, deps: Deps) {
  return {
    payDeposit(
      recyclerId: string,
      orderId: string,
      _method: 'upi' | 'netbanking' | 'card',
    ): void {
      void _method;
      const now = deps.now();
      db.update((s) => {
        const recycler = mustUser(s, recyclerId, 'recycler');
        const order = mustOrder(s, orderId);
        if (order.recyclerId !== recyclerId) throw new RepoError('notYours');
        assertMove(order.status, 'funded', 'recycler');

        order.status = 'funded';
        order.documentsAttached = true;
        const listing = mustListing(s, order.listingId);
        listing.status = 'funded';
        pushEvent(order, 'funded', 'recycler', recycler.company, now);

        s.payments.push({
          id: `pay-dep-${order.id}-${now}`,
          orderId: order.id,
          type: 'deposit',
          amountPaise: order.depositPaise,
          userId: recyclerId,
          status: 'paid',
          at: now,
        });

        addNotif(
          s,
          order.factoryId,
          'notif.depositPaid',
          { orderId: order.id },
          `/factory/orders/${order.id}`,
          now,
        );
      });
    },

    acceptJob(driverId: string, orderId: string): void {
      const now = deps.now();
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        const order = mustOrder(s, orderId);
        assertMove(order.status, 'driver_assigned', 'driver');

        const hasActive = s.orders.some(
          (o) => o.driverId === driverId && ACTIVE_DRIVER_STATUSES.has(o.status),
        );
        if (hasActive) throw new RepoError('tripActive');

        const driverType = driver.vehicle?.type ?? 'Tempo';
        const capKg = fares[driverType].capacityTonnes * 1000;
        if (order.estimatedKg > capKg) throw new RepoError('tooHeavy');

        order.status = 'driver_assigned';
        order.driverId = driverId;
        order.pickupCode = genCode(deps.random);
        order.deliveryCode = genCode(deps.random);
        order.toPickupAt = undefined;
        order.toDropAt = undefined;

        const listing = mustListing(s, order.listingId);
        listing.status = 'driver_assigned';
        pushEvent(order, 'driver_assigned', 'driver', driver.name, now);

        addNotif(
          s,
          order.factoryId,
          'notif.driverAssigned',
          { orderId: order.id, driver: driver.name },
          `/factory/orders/${order.id}`,
          now,
        );
        addNotif(
          s,
          order.recyclerId,
          'notif.driverAssigned',
          { orderId: order.id, driver: driver.name },
          `/recycler/orders/${order.id}`,
          now,
        );
      });
    },

    skipJob(driverId: string, orderId: string): void {
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        mustOrder(s, orderId);
        if (!driver.skippedOrderIds.includes(orderId)) {
          driver.skippedOrderIds.push(orderId);
        }
      });
    },

    cancelOrder(factoryId: string, orderId: string): void {
      const now = deps.now();
      db.update((s) => {
        const factory = mustUser(s, factoryId, 'factory');
        const order = mustOrder(s, orderId);
        if (order.factoryId !== factoryId) throw new RepoError('notYours');
        if (
          order.status === 'at_pickup' ||
          order.status === 'loaded' ||
          order.status === 'in_transit' ||
          order.status === 'delivered' ||
          order.status === 'checking' ||
          order.status === 'settled'
        ) {
          throw new RepoError('tooLateToCancel');
        }
        assertMove(order.status, 'cancelled', 'factory');

        const hadDriver = order.status === 'driver_assigned' && Boolean(order.driverId);
        const hadDeposit = order.status === 'funded' || hadDriver;

        order.status = 'cancelled';
        const listing = mustListing(s, order.listingId);
        listing.status = 'cancelled';
        pushEvent(order, 'cancelled', 'factory', factory.name, now);

        if (hadDeposit) {
          s.payments.push({
            id: `pay-ref-${order.id}-${now}`,
            orderId: order.id,
            type: 'refund',
            amountPaise: order.depositPaise,
            userId: order.recyclerId,
            status: 'paid',
            at: now,
          });
          addNotif(
            s,
            order.recyclerId,
            'notif.orderCancelled',
            { orderId: order.id },
            `/recycler/orders/${order.id}`,
            now,
          );
        }

        if (hadDriver && order.driverId) {
          const feePaise = cancellationFeeRupees * 100;
          factory.pendingFeePaise += feePaise;
          s.payments.push({
            id: `pay-drv-cancel-${order.id}-${now}`,
            orderId: order.id,
            type: 'driver',
            amountPaise: feePaise,
            userId: order.driverId,
            status: 'paid',
            at: now,
          });
          addNotif(
            s,
            order.driverId,
            'notif.orderCancelled',
            { orderId: order.id },
            '/driver/earnings',
            now,
          );
        }
      });
    },

    cancelJob(driverId: string, orderId: string): void {
      const now = deps.now();
      db.update((s) => {
        const driver = mustUser(s, driverId, 'driver');
        const order = mustOrder(s, orderId);
        if (order.driverId !== driverId) throw new RepoError('notYours');
        assertMove(order.status, 'funded', 'driver');

        order.status = 'funded';
        order.driverId = undefined;
        order.pickupCode = undefined;
        order.deliveryCode = undefined;
        order.toPickupAt = undefined;
        order.toDropAt = undefined;

        const listing = mustListing(s, order.listingId);
        listing.status = 'funded';
        pushEvent(order, 'funded', 'driver', driver.name, now);

        addNotif(
          s,
          order.factoryId,
          'notif.driverCancelled',
          { orderId: order.id },
          `/factory/orders/${order.id}`,
          now,
        );
      });
    },
  };
}
