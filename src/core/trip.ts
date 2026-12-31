import { driveMs } from './config';
import type { Order } from '../data/models';

export function driveProgress(startedAt: number, now: number): number {
  if (now <= startedAt) return 0;
  const elapsed = now - startedAt;
  if (elapsed >= driveMs) return 1;
  return elapsed / driveMs;
}

export function etaMinutes(km: number, progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  return Math.ceil(km * (1 - clamped));
}

export function tripStep(order: Order, now: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 {
  switch (order.status) {
    case 'driver_assigned': {
      if (order.toPickupAt !== undefined && driveProgress(order.toPickupAt, now) >= 1) {
        return 2;
      }
      return 1;
    }
    case 'at_pickup':
      return 3;
    case 'loaded':
      return 5;
    case 'in_transit': {
      if (order.toDropAt !== undefined && driveProgress(order.toDropAt, now) >= 1) {
        return 7;
      }
      return 6;
    }
    case 'delivered':
    case 'checking':
    case 'settled':
    case 'disputed':
    case 'returning':
    case 'returned':
      return 8;
    default:
      return 1;
  }
}
