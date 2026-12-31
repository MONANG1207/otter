import { settle } from '../../core/money';
import { assertMove } from '../../core/orderRules';
import type {
  Actor,
  DbState,
  Listing,
  Order,
  Role,
  Status,
  User,
} from '../models';
import { RepoError } from '../localRepository';

export function mustUser(s: DbState, id: string, role?: Role): User {
  const user = s.users.find((u) => u.id === id);
  if (!user) throw new RepoError('userNotFound');
  if (role && user.role !== role) throw new RepoError('wrongRole');
  return user;
}

export function mustListing(s: DbState, id: string): Listing {
  const listing = s.listings.find((l) => l.id === id);
  if (!listing) throw new RepoError('listingNotFound');
  return listing;
}

export function mustOrder(s: DbState, id: string): Order {
  const order = s.orders.find((o) => o.id === id);
  if (!order) throw new RepoError('orderNotFound');
  return order;
}

export function addNotif(
  s: DbState,
  userId: string,
  key: string,
  params: Record<string, string | number>,
  path: string,
  at: number,
): void {
  s.notifications.unshift({
    id: `n-${at}-${s.notifications.length + 1}`,
    userId,
    key,
    params,
    path,
    at,
    read: false,
  });
}

export function pushEvent(
  order: Order,
  status: Status,
  actor: Actor,
  actorName: string,
  at: number,
): void {
  order.events.push({ status, at, actor, actorName });
}

export function genCode(random: () => number): string {
  return String(100000 + Math.floor(random() * 900000));
}

export function todayIso(now: number): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function finalizeSettlement(
  s: DbState,
  order: Order,
  acceptedKg: number,
  pricePerKgPaise: number,
  actor: Actor,
  actorName: string,
  now: number,
): void {
  const settlement = settle({
    kg: acceptedKg,
    pricePaise: pricePerKgPaise,
    farePaise: order.farePaise,
    depositPaise: order.depositPaise,
  });

  order.acceptedKg = acceptedKg;
  order.settlement = settlement;
  order.extraDuePaise = settlement.extraDuePaise;

  if (settlement.extraDuePaise > 0) {
    addNotif(
      s,
      order.recyclerId,
      'notif.extraDue',
      { orderId: order.id },
      `/recycler/orders/${order.id}`,
      now,
    );
    return;
  }

  assertMove(order.status, 'settled', actor);
  order.status = 'settled';
  const listing = s.listings.find((l) => l.id === order.listingId);
  if (listing) listing.status = 'settled';
  pushEvent(order, 'settled', actor, actorName, now);

  const factory = s.users.find((u) => u.id === order.factoryId);
  let factoryNet = settlement.factoryPaise;
  if (factory && factory.pendingFeePaise > 0) {
    const deducted = Math.min(factory.pendingFeePaise, factoryNet);
    factory.pendingFeePaise -= deducted;
    factoryNet -= deducted;
    if (deducted > 0) {
      s.payments.push({
        id: `pay-fee-${order.id}-${now}`,
        orderId: order.id,
        type: 'fee',
        amountPaise: deducted,
        userId: order.factoryId,
        status: 'paid',
        at: now,
      });
    }
  }

  s.payments.push(
    {
      id: `pay-fac-${order.id}-${now}`,
      orderId: order.id,
      type: 'factory',
      amountPaise: factoryNet,
      userId: order.factoryId,
      status: 'paid',
      at: now,
    },
    {
      id: `pay-drv-${order.id}-${now}`,
      orderId: order.id,
      type: 'driver',
      amountPaise: settlement.driverPaise,
      userId: order.driverId,
      status: 'paid',
      at: now,
    },
    {
      id: `pay-com-${order.id}-${now}`,
      orderId: order.id,
      type: 'commission',
      amountPaise: settlement.commissionPaise,
      status: 'paid',
      at: now,
    },
  );

  if (settlement.refundPaise > 0) {
    s.payments.push({
      id: `pay-ref-${order.id}-${now}`,
      orderId: order.id,
      type: 'refund',
      amountPaise: settlement.refundPaise,
      userId: order.recyclerId,
      status: 'paid',
      at: now,
    });
  }

  addNotif(s, order.factoryId, 'notif.orderSettled', { orderId: order.id }, `/factory/orders/${order.id}`, now);
  addNotif(s, order.recyclerId, 'notif.orderSettled', { orderId: order.id }, `/recycler/orders/${order.id}`, now);
  if (order.driverId) {
    addNotif(s, order.driverId, 'notif.farePaid', { orderId: order.id }, '/driver/earnings', now);
  }
}
