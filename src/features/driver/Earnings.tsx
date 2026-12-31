import { formatMoney } from '../../core/format';
import { useUser } from '../../data/session';
import { useDb } from '../../data/store';
import { StatusPill, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

export function DriverEarnings() {
  const user = useUser();
  const orders = useDb((s) =>
    user ? s.orders.filter((o) => o.driverId === user.id).reverse() : [],
  );
  const payments = useDb((s) =>
    user ? s.payments.filter((p) => p.userId === user.id && p.type === 'driver') : [],
  );

  usePageTitle('Earnings | Otter');

  if (!user) return null;

  const totalEarned = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const completedCount = orders.filter((o) => o.status === 'settled' || o.status === 'returned').length;

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Earnings</h1>

      <div className={styles.card}>
        <span className={styles.muted}>Total earned</span>
        <strong style={{ fontSize: 'var(--text-display)', fontWeight: 600 }}>
          {formatMoney(totalEarned)}
        </strong>
        <span className={styles.muted}>{completedCount} completed trip(s)</span>
      </div>

      <div className={styles.stackSm}>
        {orders.map((order) => {
          const paid = payments
            .filter((p) => p.orderId === order.id)
            .reduce((sum, p) => sum + p.amountPaise, 0);
          const isPaid = paid > 0;
          return (
            <div key={order.id} className={styles.card}>
              <div className={styles.rowBetween}>
                <strong>{order.id}</strong>
                <StatusPill
                  status={isPaid ? 'settled' : 'under_review'}
                  label={isPaid ? 'Paid' : 'Pending'}
                />
              </div>
              <span>Fare: {formatMoney(isPaid ? paid : order.farePaise)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
