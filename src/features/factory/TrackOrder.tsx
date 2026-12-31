import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { formatKg, formatMoney } from '../../core/format';
import { driveProgress } from '../../core/trip';
import { useUser } from '../../data/session';
import { useDb, useNow } from '../../data/store';
import { EmptyState, PersonRow, usePageTitle } from '../shared/components';
import { OrderSlip } from '../shared/orderSlip/OrderSlip';
import { RouteMap } from '../shared/routeMap/RouteMap';
import styles from './factory.module.css';

export function TrackOrder() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const now = useNow(500);

  const order = useDb((s) => s.orders.find((o) => o.id === orderId));
  const listing = useDb((s) => s.listings.find((l) => l.id === order?.listingId));
  const driver = useDb((s) => s.users.find((u) => u.id === order?.driverId));
  const recycler = useDb((s) => s.users.find((u) => u.id === order?.recyclerId));

  usePageTitle(`${order?.id ?? 'Track order'} | Otter`);

  if (!user || !order) {
    return (
      <EmptyState
        text="Order not found."
        actionLabel="Back to orders"
        onAction={() => navigate('/factory/orders')}
      />
    );
  }

  const arrivedAtPickup =
    order.status === 'driver_assigned' &&
    order.toPickupAt !== undefined &&
    driveProgress(order.toPickupAt, now) >= 1;

  const showMap = order.status === 'driver_assigned' || order.status === 'in_transit';

  return (
    <div className={styles.stack}>
      {arrivedAtPickup && order.pickupCode ? (
        <div className={styles.noteCard}>
          <span className={styles.muted}>{t('core.pickupCode')}</span>
          <strong style={{ fontSize: 'var(--text-display)', letterSpacing: '0.12em' }}>
            {order.pickupCode}
          </strong>
          <span>Tell this code to the driver</span>
        </div>
      ) : null}

      {order.status === 'settled' && order.settlement ? (
        <div className={styles.card}>
          <strong>Final settlement</strong>
          <span>
            Accepted weight: {formatKg(order.acceptedKg ?? order.estimatedKg)} · You receive{' '}
            {formatMoney(order.settlement.factoryPaise)}
          </span>
        </div>
      ) : null}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 'var(--space-24)',
          alignItems: 'start',
        }}
      >
        <OrderSlip order={order} listing={listing} viewer="factory" />

        <div className={styles.stackSm}>
          {driver ? (
            <PersonRow
              name={driver.name}
              detail={`${driver.vehicle?.type ?? 'Tempo'} · ${driver.vehicle?.number ?? ''}`}
              phone={driver.phone}
              verified
            />
          ) : null}

          {showMap ? (
            <RouteMap
              fromLabel={order.status === 'in_transit' ? listing?.area ?? 'Pickup' : 'Naroda'}
              toLabel={order.status === 'in_transit' ? recycler?.area ?? 'Drop' : listing?.area ?? 'Pickup'}
              km={order.km}
              startedAt={order.status === 'in_transit' ? order.toDropAt : order.toPickupAt}
            />
          ) : null}

          {order.w1 ? (
            <div className={styles.card}>
              <strong>Pickup weight slip: {formatKg(order.w1.kg)}</strong>
              <img src={order.w1.photo.src} alt="Pickup weight slip" className={styles.thumb} />
            </div>
          ) : null}

          {order.w2 ? (
            <div className={styles.card}>
              <strong>Delivery weight slip: {formatKg(order.w2.kg)}</strong>
              <img src={order.w2.photo.src} alt="Delivery weight slip" className={styles.thumb} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
