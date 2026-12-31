import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { formatKg, formatMoney } from '../../core/format';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  EmptyState,
  PersonRow,
  useAction,
  usePageTitle,
} from '../shared/components';
import { OrderSlip } from '../shared/orderSlip/OrderSlip';
import styles from '../factory/factory.module.css';

export function RecyclerOrderDetail() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();

  const order = useDb((s) => s.orders.find((o) => o.id === orderId));
  const listing = useDb((s) => s.listings.find((l) => l.id === order?.listingId));
  const factory = useDb((s) => s.users.find((u) => u.id === order?.factoryId));
  const driver = useDb((s) => s.users.find((u) => u.id === order?.driverId));

  usePageTitle(`${order?.id ?? 'Order'} | Otter`);

  if (!user || !order) {
    return (
      <EmptyState
        text="Order not found."
        actionLabel="Back to orders"
        onAction={() => navigate('/recycler/orders')}
      />
    );
  }

  const isFunded = order.status !== 'offer_accepted';

  return (
    <div className={styles.stack}>
      {order.status === 'offer_accepted' ? (
        <div className={styles.noteCard}>
          <strong>Deposit needed: {formatMoney(order.depositPaise)}</strong>
          <span>
            This is held safely and released only after you confirm delivery. Any extra is refunded.
          </span>
          <AppButton onClick={() => navigate(`/recycler/orders/${order.id}/pay`)}>
            {t('core.payDeposit')}
          </AppButton>
        </div>
      ) : null}

      {order.status === 'in_transit' && order.deliveryCode ? (
        <div className={styles.noteCard}>
          <span className={styles.muted}>{t('core.deliveryCode')}</span>
          <strong style={{ fontSize: 'var(--text-display)', letterSpacing: '0.12em' }}>
            {order.deliveryCode}
          </strong>
          <span>Tell this code to the driver.</span>
        </div>
      ) : null}

      {order.status === 'delivered' ? (
        <AppButton onClick={() => navigate(`/recycler/orders/${order.id}/check`)}>
          Weigh and check
        </AppButton>
      ) : null}

      {order.extraDuePaise > 0 ? (
        <div className={styles.noteCard}>
          <strong>Extra payment needed: {formatMoney(order.extraDuePaise)}</strong>
          <span>The final weight is higher than the deposit estimate.</span>
          <AppButton busy={busy} onClick={() => run(() => repo.payExtra(user.id, order.id))}>
            Pay {formatMoney(order.extraDuePaise)}
          </AppButton>
        </div>
      ) : null}

      {order.status === 'settled' && order.settlement ? (
        <div className={styles.card}>
          <strong>
            Final amount {formatMoney(order.settlement.valuePaise)} for{' '}
            {formatKg(order.acceptedKg ?? order.estimatedKg)}. Refund of{' '}
            {formatMoney(order.settlement.refundPaise)} will return to you.
          </strong>
        </div>
      ) : null}

      <OrderSlip order={order} listing={listing} viewer="recycler" />

      {isFunded && factory ? (
        <PersonRow
          name={factory.company}
          detail={`${factory.name} · ${factory.address ?? factory.area}`}
          phone={factory.phone}
          verified
        />
      ) : null}

      {driver ? (
        <PersonRow
          name={driver.name}
          detail={`${driver.vehicle?.type ?? 'Tempo'} · ${driver.vehicle?.number ?? ''}`}
          phone={driver.phone}
        />
      ) : null}
    </div>
  );
}
