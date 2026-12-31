import { useNavigate } from 'react-router';
import { formatKg } from '../../core/format';
import { useDb } from '../../data/store';
import { AppButton, StatusPill, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

export function AdminDisputes() {
  const navigate = useNavigate();
  const orders = useDb((s) =>
    s.orders.filter((o) => o.status === 'disputed' || o.status === 'returning'),
  );
  const disputes = useDb((s) => s.disputes);

  usePageTitle('Disputes | Otter');

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Disputes</h1>

      {orders.length === 0 ? (
        <div className={styles.card}>
          <p>No disputes right now.</p>
        </div>
      ) : (
        <div className={styles.stackSm}>
          {orders.map((order) => {
            const d = disputes.find((item) => item.orderId === order.id);
            return (
              <div key={order.id} className={styles.card}>
                <div className={styles.rowBetween}>
                  <strong>{order.id}</strong>
                  <StatusPill status={order.status} />
                </div>
                <span>
                  Reason: {d?.reason ?? 'weight'} · Pickup {order.w1 ? formatKg(order.w1.kg) : '—'} vs
                  Delivery {order.w2 ? formatKg(order.w2.kg) : '—'}
                </span>
                <AppButton
                  variant="secondary"
                  onClick={() => navigate(`/admin/disputes/${order.id}`)}
                >
                  Review dispute
                </AppButton>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
