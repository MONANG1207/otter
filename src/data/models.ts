import type { Lang } from '../l10n';

export type Role = 'factory' | 'recycler' | 'driver' | 'admin';
export type Grade = 'mixed' | 'heavy' | 'turnings' | 'cut';
export type VehicleType = 'Tempo' | 'Truck' | 'Trailer';
export type Area = 'Vatva GIDC' | 'Odhav GIDC' | 'Naroda' | 'Sanand' | 'Kalol';

export type Status =
  | 'draft'
  | 'under_review'
  | 'open'
  | 'offer_accepted'
  | 'funded'
  | 'driver_assigned'
  | 'at_pickup'
  | 'loaded'
  | 'in_transit'
  | 'delivered'
  | 'checking'
  | 'settled'
  | 'rejected'
  | 'cancelled'
  | 'disputed'
  | 'returning'
  | 'returned';

export type Actor = Role | 'system';

export type Photo = {
  id: string;
  src: string;
};

export type Slip = {
  kg: number;
  photo: Photo;
};

export type Settlement = {
  valuePaise: number;
  commissionPaise: number;
  factoryPaise: number;
  driverPaise: number;
  finalCostPaise: number;
  refundPaise: number;
  extraDuePaise: number;
};

export type User = {
  id: string;
  role: Role;
  name: string;
  company: string;
  phone: string;
  language: Lang;
  status: 'pending' | 'approved' | 'rejected';
  rejectReason?: string;
  rating?: number;
  area: Area;
  vehicle?: { type: VehicleType; number: string };
  gst?: string;
  licence?: string;
  address?: string;
  bank?: { holder: string; account: string; ifsc: string };
  materials?: Grade[];
  documents: Photo[];
  skippedOrderIds: string[];
  pendingFeePaise: number;
};

export type Slot = 'morning' | 'afternoon' | 'evening';

export type Listing = {
  id: string;
  factoryId: string;
  material: 'steel';
  grade: Grade;
  weightKg: number;
  photos: Photo[];
  address: string;
  area: Area;
  date: string;
  slot: Slot;
  status: Status;
  expectedPricePaise?: number;
  rejectReason?: string;
  createdAt: number;
};

export type Offer = {
  id: string;
  listingId: string;
  recyclerId: string;
  pricePerKgPaise: number;
  validUntil: number;
  status: 'sent' | 'accepted' | 'closed';
};

export type OrderEvent = {
  status: Status;
  at: number;
  actor: Actor;
  actorName: string;
};

export type Order = {
  id: string;
  listingId: string;
  offerId: string;
  factoryId: string;
  recyclerId: string;
  driverId?: string;
  status: Status;
  km: number;
  vehicle: VehicleType;
  pricePerKgPaise: number;
  estimatedKg: number;
  farePaise: number;
  depositPaise: number;
  pickupCode?: string;
  deliveryCode?: string;
  toPickupAt?: number;
  toDropAt?: number;
  loadingPhotos: Photo[];
  documentsAttached: boolean;
  w1?: Slip;
  w2?: Slip;
  acceptedKg?: number;
  proposedPricePaise?: number;
  extraDuePaise: number;
  settlement?: Settlement;
  events: OrderEvent[];
};

export type Payment = {
  id: string;
  orderId: string;
  type: 'deposit' | 'extra' | 'factory' | 'driver' | 'commission' | 'refund' | 'fee';
  amountPaise: number;
  userId?: string;
  status: 'pending' | 'paid';
  at: number;
};

export type DisputeReason = 'weight' | 'wrongType' | 'mixed' | 'dirt' | 'other';

export type Dispute = {
  orderId: string;
  reason: DisputeReason;
  photos: Photo[];
  decision?: string;
};

export type AppNotification = {
  id: string;
  userId: string;
  key: string;
  params: Record<string, string | number>;
  path: string;
  at: number;
  read: boolean;
};

export type TimedEvent = {
  id: string;
  dueAt: number;
  kind: 'simOffer';
  listingId: string;
  recyclerId: string;
  pricePerKgPaise: number;
};

export type Draft = {
  step: 1 | 2 | 3;
  photos: Photo[];
  grade?: Grade;
  weightText: string;
  unit: 'kg' | 't';
  date?: string;
  slot?: Slot;
};

export type DbState = {
  version: 1;
  rev: number;
  users: User[];
  listings: Listing[];
  offers: Offer[];
  orders: Order[];
  payments: Payment[];
  disputes: Dispute[];
  notifications: AppNotification[];
  timed: TimedEvent[];
  drafts: Record<string, Draft>;
  nextOrderNo: number;
};
