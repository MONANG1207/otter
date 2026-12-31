export const commissionRate = 0.03;            // taken from the factory
export const depositBuffer = 0.10;             // 10% extra on scrap value
export const weightToleranceKg = 20;           // or 0.5%, whichever is larger
export const weightTolerancePercent = 0.005;
export const cancellationFeeRupees = 500;

export const fares = {
  Tempo:   { capacityTonnes: 1.5, base: 600,  perKm: 75 },
  Truck:   { capacityTonnes: 10,  base: 1500, perKm: 100 },
  Trailer: { capacityTonnes: 25,  base: 3000, perKm: 150 },
} as const;

export const maxPostKg = 25000;
export const maxPricePerKgRupees = 500;
export const driveMs = 8000;
export const otpResendSeconds = 30;
export const demoOtp = '123456';
export const offerDelayMs = { min: 5000, max: 10000 } as const;
export const maxPhotosPerListing = 4;
export const photoMaxSidePx = 800;
export const photoJpegQuality = 0.7;
