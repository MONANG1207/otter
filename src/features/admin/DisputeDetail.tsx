import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { formatKg, formatMoney } from '../../core/format';
import { parseWeightKg } from '../../core/parse';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  EmptyState,
  NumberField,
  StatusPill,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from '../factory/factory.module.css';

export function DisputeDetail() {
  const { orderId } = useParams();
  const admin = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();

  const order = useDb((s) => s.orders.find((o) => o.id === orderId));
  const dispute = useDb((s) => s.disputes.find((d) => d.orderId === orderId));

  const [weightText, setWeightText] = useState(
    order?.w2?.kg ? String(order.w2.kg) : order?.w1?.kg ? String(order.w1.kg) : '',
  );
  const [fault, setFault] = useState<'factory' | 'recycler'>('factory');
  const [error, setError] = useState('');

  usePageTitle(`Dispute ${order?.id ?? ''} | Otter`);

  if (!admin || !order) {
    return (
      <EmptyState
        text="Dispute not found."
        actionLabel="Back to disputes"
        onAction={() => navigate('/admin/disputes')}
      />
    );
  }

  const handleDecideWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseWeightKg(weightText, 'kg');
    if (!parsed.ok) {
      setError('Enter a valid whole weight in kg.');
      return;
    }
    setError('');
    await run(() => repo.decideWeight(admin.id, order.id, parsed.value));
    snack('Dispute settled.');
    navigate('/admin/disputes', { replace: true });
  };

  const handleDecideReturn = async () => {
    await run(() => repo.decideReturn(admin.id, order.id, fault));
    snack('Return settled.');
    navigate('/admin/disputes', { replace: true });
  };

  return (
    <div className={styles.stack}>
      <div className={styles.rowBetween}>
        <h1 className={styles.title}>{order.id}</h1>
        <StatusPill status={order.status} />
      </div>

      <p className={styles.muted}>Reason: {dispute?.reason ?? 'weight'}</p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 'var(--space-16)',
        }}
      >
        <div className={styles.card}>
          <strong>Pickup weighbridge (Driver)</strong>
          <span>{order.w1 ? formatKg(order.w1.kg) : '—'}</span>
          {order.w1?.photo ? (
            <img src={order.w1.photo.src} alt="Pickup slip" className={styles.thumb} />
          ) : null}
        </div>

        <div className={styles.card}>
          <strong>Delivery weighbridge (Recycler)</strong>
          <span>{order.w2 ? formatKg(order.w2.kg) : '—'}</span>
          {order.w2?.photo ? (
            <img src={order.w2.photo.src} alt="Delivery slip" className={styles.thumb} />
          ) : null}
        </div>
      </div>

      {order.status === 'disputed' ? (
        <form className={styles.formWrap} onSubmit={handleDecideWeight} noValidate>
          <NumberField
            label="Accepted weight (kg)"
            value={weightText}
            onChange={setWeightText}
            unit="kg"
            error={error}
          />
          <AppButton type="submit" busy={busy} fullWidthOnDesktop>
            Decide
          </AppButton>
        </form>
      ) : order.status === 'returning' ? (
        <div className={styles.formWrap}>
          <p>Two-way transport fare: {formatMoney(order.farePaise * 2)}</p>
          <ChoiceChips
            label="Who pays the return fares?"
            options={[
              { value: 'factory', label: 'Factory at fault' },
              { value: 'recycler', label: 'Recycler at fault' },
            ]}
            value={fault}
            onChange={(v) => setFault(v as 'factory' | 'recycler')}
          />
          <AppButton busy={busy} fullWidthOnDesktop onClick={handleDecideReturn}>
            Decide return
          </AppButton>
        </div>
      ) : null}
    </div>
  );
}
