import { CheckCircle } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { formatMoney } from '../../core/format';
import { parseWeightKg } from '../../core/parse';
import { driveProgress, tripStep } from '../../core/trip';
import type { Photo } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb, useNow } from '../../data/store';
import {
  AppButton,
  EmptyState,
  NumberField,
  OtpBoxes,
  PhotoPicker,
  useAction,
  usePageTitle,
} from '../shared/components';
import { RouteMap } from '../shared/routeMap/RouteMap';
import styles from '../factory/factory.module.css';

const SAMPLE_PHOTOS = [
  { id: 'load-1', src: '/samples/mixed.svg', label: 'Sample photo 1' },
  { id: 'load-2', src: '/samples/heavy.svg', label: 'Sample photo 2' },
];

export function DriverTrip() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const now = useNow(200);
  const { run, busy } = useAction();

  const order = useDb((s) => {
    if (!user) return undefined;
    const mine = s.orders.filter((o) => o.driverId === user.id);
    const active = mine.find((o) =>
      ['driver_assigned', 'at_pickup', 'loaded', 'in_transit'].includes(o.status),
    );
    return active ?? mine[mine.length - 1];
  });
  const listing = useDb((s) => s.listings.find((l) => l.id === order?.listingId));
  const factory = useDb((s) => s.users.find((u) => u.id === order?.factoryId));
  const recycler = useDb((s) => s.users.find((u) => u.id === order?.recyclerId));

  const [pickupCode, setPickupCode] = useState('');
  const [deliveryCode, setDeliveryCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [loadingPhotos, setLoadingPhotos] = useState<Photo[]>([]);
  const [step4Open, setStep4Open] = useState(false);
  const [weightText, setWeightText] = useState('');
  const [slipPhoto, setSlipPhoto] = useState<Photo[]>([]);
  const [weightError, setWeightError] = useState('');

  usePageTitle('Trip | Otter');

  if (!user) return null;

  if (!order) {
    return (
      <EmptyState
        text="No active trip right now."
        actionLabel="Find jobs"
        onAction={() => navigate('/driver')}
      />
    );
  }

  const baseStep = tripStep(order, now);
  const step = baseStep === 3 && step4Open ? 4 : baseStep;

  const pickupProgress = order.toPickupAt !== undefined ? driveProgress(order.toPickupAt, now) : 0;
  const dropProgress = order.toDropAt !== undefined ? driveProgress(order.toDropAt, now) : 0;

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <span className={styles.muted}>
          {order.id} · Step {step} of 8
        </span>
        <h1 className={styles.title}>
          {step === 1 && 'Go to pickup'}
          {step === 2 && 'Enter pickup code'}
          {step === 3 && 'Take loading photos'}
          {step === 4 && 'Weigh at the weighbridge'}
          {step === 5 && 'Check documents'}
          {step === 6 && 'Drive to the recycler'}
          {step === 7 && 'Enter delivery code'}
          {step === 8 && 'Trip complete'}
        </h1>
      </div>

      {step === 1 ? (
        <div className={styles.stack}>
          <RouteMap
            fromLabel="Naroda"
            toLabel={listing?.area ?? 'Pickup'}
            km={order.km}
            startedAt={order.toPickupAt}
          />
          {order.toPickupAt === undefined ? (
            <AppButton busy={busy} onClick={() => run(() => repo.startDrive(user.id, order.id))}>
              Start driving
            </AppButton>
          ) : pickupProgress < 1 ? (
            <span className={styles.muted}>Driving to pickup...</span>
          ) : null}
          <AppButton
            variant="danger"
            busy={busy}
            onClick={async () => {
              await run(() => repo.cancelJob(user.id, order.id));
              navigate('/driver', { replace: true });
            }}
          >
            Cancel job
          </AppButton>
        </div>
      ) : null}

      {step === 2 ? (
        <form
          className={styles.stackSm}
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await run(() => repo.enterPickupCode(user.id, order.id, pickupCode));
            if (ok === undefined && pickupCode !== order.pickupCode) {
              setCodeError('Code is not correct.');
            }
          }}
        >
          <p>Ask {factory?.name ?? 'the factory'} for the 6-digit pickup code.</p>
          <OtpBoxes
            value={pickupCode}
            onChange={(v) => {
              setPickupCode(v);
              if (codeError) setCodeError('');
            }}
            error={codeError}
          />
          <AppButton type="submit" busy={busy}>
            {t('core.verify')}
          </AppButton>
        </form>
      ) : null}

      {step === 3 ? (
        <div className={styles.stackSm}>
          <p>Add at least 2 photos of the loaded scrap.</p>
          <PhotoPicker
            photos={loadingPhotos}
            onChange={setLoadingPhotos}
            max={4}
            samples={SAMPLE_PHOTOS}
          />
          <AppButton
            disabled={loadingPhotos.length < 2}
            onClick={() => setStep4Open(true)}
          >
            {t('core.next')}
          </AppButton>
        </div>
      ) : null}

      {step === 4 ? (
        <form
          className={styles.stackSm}
          onSubmit={async (e) => {
            e.preventDefault();
            const parsed = parseWeightKg(weightText, 'kg');
            if (!parsed.ok) {
              setWeightError('Enter a valid whole weight in kg.');
              return;
            }
            if (slipPhoto.length < 1) {
              setWeightError('Add the weighbridge slip photo.');
              return;
            }
            setWeightError('');
            await run(() =>
              repo.finishLoading(user.id, order.id, loadingPhotos, {
                kg: parsed.value,
                photo: slipPhoto[0],
              }),
            );
            setStep4Open(false);
          }}
        >
          <NumberField
            label="Weight on weighbridge (kg)"
            value={weightText}
            onChange={setWeightText}
            unit="kg"
            placeholder="1000"
            error={weightError}
          />
          <span style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>Weight slip photo</span>
          <PhotoPicker photos={slipPhoto} onChange={setSlipPhoto} max={1} samples={SAMPLE_PHOTOS} />
          <AppButton type="submit" busy={busy}>
            {t('core.next')}
          </AppButton>
        </form>
      ) : null}

      {step === 5 ? (
        <div className={styles.stackSm}>
          <div className={styles.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
              <CheckCircle size={22} color="#1F7A4D" />
              <strong>Invoice and e-way bill attached by the factory</strong>
            </div>
            <span className={styles.muted}>Sample documents for demo</span>
          </div>
          <AppButton busy={busy} onClick={() => run(() => repo.startDrive(user.id, order.id))}>
            Drive to {recycler?.company ?? 'recycler'}
          </AppButton>
        </div>
      ) : null}

      {step === 6 ? (
        <div className={styles.stack}>
          <RouteMap
            fromLabel={listing?.area ?? 'Pickup'}
            toLabel={recycler?.area ?? 'Drop'}
            km={order.km}
            startedAt={order.toDropAt}
          />
          {dropProgress < 1 ? <span className={styles.muted}>Driving to recycler...</span> : null}
        </div>
      ) : null}

      {step === 7 ? (
        <form
          className={styles.stackSm}
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await run(() => repo.enterDeliveryCode(user.id, order.id, deliveryCode));
            if (ok === undefined && deliveryCode !== order.deliveryCode) {
              setCodeError('Code is not correct.');
            }
          }}
        >
          <p>Ask {recycler?.company ?? 'the recycler'} for the 6-digit delivery code.</p>
          <OtpBoxes
            value={deliveryCode}
            onChange={(v) => {
              setDeliveryCode(v);
              if (codeError) setCodeError('');
            }}
            error={codeError}
          />
          <AppButton type="submit" busy={busy}>
            {t('core.verify')}
          </AppButton>
        </form>
      ) : null}

      {step === 8 ? (
        <div className={styles.card}>
          <strong>
            Trip complete. {formatMoney(order.farePaise)} will be paid after the recycler confirms.
          </strong>
          <AppButton variant="secondary" onClick={() => navigate('/driver/earnings')}>
            View earnings
          </AppButton>
        </div>
      ) : null}
    </div>
  );
}
