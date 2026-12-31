import type { Db, Deps } from './localRepository';
import { deliveryActions } from './actions/delivery';
import { eventActions } from './actions/events';
import { listingActions } from './actions/listings';
import { orderActions } from './actions/orders';
import { userActions } from './actions/users';

export function createRepository(db: Db, deps: Deps) {
  return {
    ...userActions(db, deps),
    ...listingActions(db, deps),
    ...orderActions(db, deps),
    ...deliveryActions(db, deps),
    ...eventActions(db, deps),
    resetDemo(): void {
      db.reset();
    },
  };
}

export type Repository = ReturnType<typeof createRepository>;
