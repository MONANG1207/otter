import { useNavigate } from 'react-router';
import { fares } from '../../core/config';
import { formatKg, formatMoney } from '../../core/format';
import { useUser } from '../../data/session';
import { useDb } from '../../data/store';
import { EmptyState, StatusPill, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

export function DriverJobs() {
  const user = useUser();
  const navigate = useNavigate();
  const orders = useDb((s) =>
    user
      ? s.orders.filter((o) => o.status === 'funded' && !user.skippedOrderIds.includes(o.id))
      : [],
  );
  const listings = useDb((s) => s.listings);
  const users = useDb((s) => s.users);

  usePageTitle('Jobs | Otter');

  if (!user) return null;

  const driverType = user.vehicle?.type ?? 'Tempo';
  const driverCapKg = fares[driverType].capacityTonnes * 1000;

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Available jobs</h1>

      {orders.length === 0 ? (
        <EmptyState
          text="No jobs near you right now. New jobs appear here."
          actionLabel="Open current trip"
          onAction={() => navigate('/driver/trip')}
        />
      ) : (
        <div className={styles.stackSm}>
          {orders.map((order) => {
            const listing = listings.find((l) => l.id === order.listingId);
            const recycler = users.find((u) => u.id === order.recyclerId);
            const fits = order.estimatedKg <= driverCapKg;

            return (
              <button
                key={order.id}
                type="button"
                className={styles.card}
                style={{ textAlign: 'left', width: '100%' }}
                onClick={() => navigate(`/driver/jobs/${order.id}`)}
              >
                <div className={styles.rowBetween}>
                  <strong style={{ fontSize: 'var(--text-display)', fontWeight: 600 }}>
                    {formatMoney(order.farePaise)}
                  </strong>
                  <StatusPill
                    status={fits ? 'settled' : 'disputed'}
                    label={fits ? `Fits your ${driverType.toLowerCase()}` : `Needs a ${order.vehicle.toLowerCase()}`}
                  />
                </div>
                <span>Pickup: {listing?.area ?? 'Factory'}</span>
                <span>Drop: {recycler?.area ?? 'Recycler'}</span>
                <span className={styles.muted}>
                  {order.km} km · about {formatKg(order.estimatedKg)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
