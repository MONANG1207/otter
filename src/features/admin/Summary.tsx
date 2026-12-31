import { formatMoney } from '../../core/format';
import { useDb } from '../../data/store';
import { usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

const TERMINAL = new Set(['settled', 'cancelled', 'returned', 'rejected']);

export function AdminSummary() {
  const orders = useDb((s) => s.orders);

  usePageTitle('Summary | Otter');

  const settled = orders.filter((o) => o.status === 'settled' && o.settlement);
  const activeCount = orders.filter((o) => !TERMINAL.has(o.status)).length;
  const tradedValue = settled.reduce((sum, o) => sum + (o.settlement?.valuePaise ?? 0), 0);
  const commissionEarned = settled.reduce(
    (sum, o) => sum + (o.settlement?.commissionPaise ?? 0),
    0,
  );

  const items = [
    { label: 'Total orders', value: String(orders.length) },
    { label: 'Active orders', value: String(activeCount) },
    { label: 'Total traded value', value: formatMoney(tradedValue) },
    { label: 'Commission earned', value: formatMoney(commissionEarned) },
  ];

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Summary</h1>
      <div className={styles.stackSm}>
        {items.map((item) => (
          <div key={item.label} className={styles.card}>
            <span className={styles.muted}>{item.label}</span>
            <strong style={{ fontSize: 'var(--text-display)', fontWeight: 600 }}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}
