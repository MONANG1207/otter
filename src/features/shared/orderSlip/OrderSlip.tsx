import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatKg, formatMoney, formatPrice } from '../../../core/format';
import type { Listing, Order, Role } from '../../../data/models';
import { StatusPill } from '../components';
import { StageTimeline } from './StageTimeline';
import styles from './orderSlip.module.css';

export function OrderSlip({
  order,
  listing,
  viewer,
  actionSlot,
}: {
  order: Order;
  listing?: Listing;
  viewer: Role;
  actionSlot?: ReactNode;
}) {
  const { t } = useTranslation();
  const displayWeight = order.acceptedKg ?? order.w2?.kg ?? order.w1?.kg ?? order.estimatedKg;
  const effectivePrice = order.proposedPricePaise ?? order.pricePerKgPaise;
  const totalValue = order.settlement?.valuePaise ?? Math.round(displayWeight * effectivePrice);

  return (
    <section className={styles.slip} aria-label={`Order slip ${order.id}`}>
      {order.status === 'settled' ? (
        <span className={styles.stamp}>{t('core.settled')}</span>
      ) : null}

      <div className={styles.header}>
        <span className={styles.kicker}>WEIGHBRIDGE ORDER SLIP</span>
        <span className={styles.orderId}>{order.id}</span>
        <div>
          <StatusPill status={order.status} />
        </div>
      </div>

      <hr className={styles.dotted} />

      <div className={styles.rows}>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Material</span>
          <span className={styles.rowVal}>Steel scrap</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Grade</span>
          <span className={styles.rowVal}>{listing?.grade ?? 'mixed'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>
            {order.acceptedKg ? 'Accepted weight' : 'Estimated weight'}
          </span>
          <span className={styles.rowVal}>{formatKg(displayWeight)}</span>
        </div>
        {viewer !== 'driver' ? (
          <>
            <div className={styles.row}>
              <span className={styles.rowLabel}>Price per kg</span>
              <span className={styles.rowVal}>{formatPrice(effectivePrice)}</span>
            </div>
            <div className={styles.row}>
              <span className={styles.rowLabel}>Scrap value</span>
              <span className={styles.rowVal}>{formatMoney(totalValue)}</span>
            </div>
          </>
        ) : (
          <div className={styles.row}>
            <span className={styles.rowLabel}>Transport fare</span>
            <span className={styles.rowVal}>{formatMoney(order.farePaise)}</span>
          </div>
        )}
      </div>

      <hr className={styles.dotted} />

      <StageTimeline events={order.events} current={order.status} />

      {actionSlot ? <div>{actionSlot}</div> : null}
    </section>
  );
}
