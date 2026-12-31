import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { fares } from '../../core/config';
import { formatKg, formatMoney } from '../../core/format';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ConfirmSheet,
  EmptyState,
  StatusPill,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from '../factory/factory.module.css';

export function JobDetail() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();

  const order = useDb((s) => s.orders.find((o) => o.id === orderId));
  const listing = useDb((s) => s.listings.find((l) => l.id === order?.listingId));
  const recycler = useDb((s) => s.users.find((u) => u.id === order?.recyclerId));
  const [confirmOpen, setConfirmOpen] = useState(false);

  usePageTitle('Job details | Otter');

  if (!user || !order) {
    return (
      <EmptyState
        text="Job not found."
        actionLabel="Back to jobs"
        onAction={() => navigate('/driver')}
      />
    );
  }

  const driverType = user.vehicle?.type ?? 'Tempo';
  const fits = order.estimatedKg <= fares[driverType].capacityTonnes * 1000;

  const handleAccept = async () => {
    await run(() => repo.acceptJob(user.id, order.id));
    setConfirmOpen(false);
    snack('Job accepted.');
    navigate('/driver/trip', { replace: true });
  };

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>{order.id}</h1>

      <div className={styles.card}>
        <div className={styles.rowBetween}>
          <strong style={{ fontSize: 'var(--text-display)', fontWeight: 600 }}>
            {formatMoney(order.farePaise)}
          </strong>
          <StatusPill
            status={fits ? 'settled' : 'disputed'}
            label={fits ? `Fits your ${driverType.toLowerCase()}` : `Needs a ${order.vehicle.toLowerCase()}`}
          />
        </div>
        <span>Pickup: {listing?.address ?? listing?.area}</span>
        <span>Drop: {recycler?.address ?? recycler?.area}</span>
        <span className={styles.muted}>
          Distance: {order.km} km · Load: about {formatKg(order.estimatedKg)}
        </span>
      </div>

      {fits ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
          <AppButton onClick={() => setConfirmOpen(true)}>{t('core.acceptJob')}</AppButton>
          <AppButton
            variant="secondary"
            busy={busy}
            onClick={async () => {
              await run(() => repo.skipJob(user.id, order.id));
              navigate('/driver', { replace: true });
            }}
          >
            Skip
          </AppButton>
        </div>
      ) : (
        <div className={styles.noteCard}>
          <span>
            This load is {formatKg(order.estimatedKg)}, which is too heavy for your {driverType.toLowerCase()}.
          </span>
          <AppButton variant="secondary" onClick={() => navigate('/driver')}>
            Back to jobs
          </AppButton>
        </div>
      )}

      <ConfirmSheet
        open={confirmOpen}
        title={`Accept job ${order.id} for ${formatMoney(order.farePaise)}?`}
        confirmLabel={t('core.acceptJob')}
        busy={busy}
        onConfirm={handleAccept}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
