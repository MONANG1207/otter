import type { Actor, Status } from '../data/models';

export const STATUSES: readonly Status[] = [
  'draft',
  'under_review',
  'open',
  'offer_accepted',
  'funded',
  'driver_assigned',
  'at_pickup',
  'loaded',
  'in_transit',
  'delivered',
  'checking',
  'settled',
  'rejected',
  'cancelled',
  'disputed',
  'returning',
  'returned',
] as const;

export const ACTORS: readonly Actor[] = ['factory', 'recycler', 'driver', 'admin', 'system'] as const;

export const ALLOWED: readonly (readonly [Status, Status, Actor])[] = [
  ['draft', 'under_review', 'factory'],
  ['under_review', 'open', 'admin'],
  ['under_review', 'rejected', 'admin'],
  ['open', 'offer_accepted', 'factory'],
  ['offer_accepted', 'funded', 'recycler'],
  ['funded', 'driver_assigned', 'driver'],
  ['driver_assigned', 'at_pickup', 'driver'],
  ['at_pickup', 'loaded', 'driver'],
  ['loaded', 'in_transit', 'driver'],
  ['in_transit', 'delivered', 'driver'],
  ['delivered', 'checking', 'recycler'],
  ['checking', 'settled', 'recycler'],
  ['checking', 'disputed', 'recycler'],
  ['checking', 'settled', 'factory'],
  ['checking', 'disputed', 'factory'],
  ['disputed', 'settled', 'admin'],
  ['disputed', 'returned', 'admin'],
  ['under_review', 'cancelled', 'factory'],
  ['open', 'cancelled', 'factory'],
  ['offer_accepted', 'cancelled', 'factory'],
  ['funded', 'cancelled', 'factory'],
  ['driver_assigned', 'cancelled', 'factory'],
  ['driver_assigned', 'funded', 'driver'],
  ['checking', 'returning', 'recycler'],
  ['returning', 'returned', 'admin'],
] as const;

const ALLOWED_SET = new Set(ALLOWED.map(([from, to, actor]) => `${from}>${to}>${actor}`));

export function canMove(from: Status, to: Status, actor: Actor): boolean {
  return ALLOWED_SET.has(`${from}>${to}>${actor}`);
}

export function assertMove(from: Status, to: Status, actor: Actor): void {
  if (!canMove(from, to, actor)) {
    throw new Error('badTransition');
  }
}
