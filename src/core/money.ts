import {
  commissionRate,
  depositBuffer,
  fares,
  weightToleranceKg,
  weightTolerancePercent,
} from './config';
import type { Settlement, VehicleType } from '../data/models';

export function fareFor(vehicle: VehicleType, km: number): number {
  const spec = fares[vehicle];
  return Math.round((spec.base + spec.perKm * km) * 100);
}

export function vehicleFor(kg: number): VehicleType | null {
  if (kg <= fares.Tempo.capacityTonnes * 1000) return 'Tempo';
  if (kg <= fares.Truck.capacityTonnes * 1000) return 'Truck';
  if (kg <= fares.Trailer.capacityTonnes * 1000) return 'Trailer';
  return null;
}

export function depositFor(kg: number, pricePaise: number, farePaise: number): number {
  const estimatedValue = Math.round(kg * pricePaise);
  const withBuffer = Math.round(estimatedValue * (1 + depositBuffer));
  return withBuffer + Math.round(farePaise);
}

export function settle(i: {
  kg: number;
  pricePaise: number;
  farePaise: number;
  depositPaise: number;
}): Settlement {
  const valuePaise = Math.round(i.kg * i.pricePaise);
  const commissionPaise = Math.round(valuePaise * commissionRate);
  const factoryPaise = valuePaise - commissionPaise;
  const driverPaise = Math.round(i.farePaise);
  const finalCostPaise = valuePaise + driverPaise;
  const diff = Math.round(i.depositPaise) - finalCostPaise;

  return {
    valuePaise,
    commissionPaise,
    factoryPaise,
    driverPaise,
    finalCostPaise,
    refundPaise: diff >= 0 ? diff : 0,
    extraDuePaise: diff < 0 ? Math.abs(diff) : 0,
  };
}

export function withinTolerance(w1: number, w2: number): boolean {
  const allowed = Math.max(weightToleranceKg, w1 * weightTolerancePercent);
  return Math.abs(w1 - w2) <= allowed;
}
