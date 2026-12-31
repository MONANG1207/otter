import { useState } from 'react';
import { useNavigate } from 'react-router';
import { formatKg, formatMoney } from '../../core/format';
import { useUser } from '../../data/session';
import { useDb } from '../../data/store';
import { AppButton, ChoiceChips, EmptyState, StatusPill, usePageTitle } from '../shared/components';
import styles from './factory.module.css';

const PAST_STATUSES = new Set(['settled', 'cancelled', 'returned', 'rejected']);

export function FactoryOrders() {
  const user = useUser();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'active' | 'past'>('active');

  const orders = useDb((s) =>
    user ? s.orders.filter((o) => o.factoryId === user.id).reverse() : [],
  );

  usePageTitle('Factory Orders | Otter');

  if (!user) return null;

  const list = orders.filter((o) =>
    tab === 'past' ? PAST_STATUSES.has(o.status) : !PAST_STATUSES.has(o.status),
  );
  const totalEarned = orders
    .filter((o) => o.status === 'settled' && o.settlement)
    .reduce((sum, o) => sum + (o.settlement?.factoryPaise ?? 0), 0);

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Orders</h1>

      <ChoiceChips
        label="View"
        options={[
          { value: 'active', label: 'Active' },
          { value: 'past', label: 'Past' },
        ]}
        value={tab}
        onChange={(v) => setTab(v as 'active' | 'past')}
      />

      {tab === 'past' ? (
        <div className={styles.card}>
          <span className={styles.muted}>Total earned</span>
          <strong style={{ fontSize: 'var(--text-title)', fontWeight: 600 }}>
            {formatMoney(totalEarned)}
          </strong>
        </div>
      ) : null}

      {list.length === 0 ? (
        <EmptyState
          text={tab === 'active' ? 'No active orders.' : 'No past orders yet.'}
          actionLabel="Sell scrap"
          onAction={() => navigate('/factory/sell/photos')}
        />
      ) : (
        <div className={styles.stackSm}>
          {list.map((order) => (
            <div key={order.id} className={styles.card}>
              <div className={styles.rowBetween}>
                <strong>{order.id}</strong>
                <StatusPill status={order.status} />
              </div>
              <span>{formatKg(order.acceptedKg ?? order.estimatedKg)}</span>
              {order.settlement ? (
                <span className={styles.muted}>
                  Received {formatMoney(order.settlement.factoryPaise)}
                </span>
              ) : null}
              <AppButton
                variant="secondary"
                onClick={() => navigate(`/factory/orders/${order.id}`)}
              >
                Open order
              </AppButton>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
