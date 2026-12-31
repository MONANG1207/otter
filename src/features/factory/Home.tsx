import { TrendUp } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { formatKg } from '../../core/format';
import { useUser } from '../../data/session';
import { useDb } from '../../data/store';
import {
  AppButton,
  EmptyState,
  StatusPill,
  StickyFooter,
  usePageTitle,
} from '../shared/components';
import styles from './factory.module.css';

const ACTIVE_ORDER_STATUSES = new Set([
  'offer_accepted',
  'funded',
  'driver_assigned',
  'at_pickup',
  'loaded',
  'in_transit',
  'delivered',
  'checking',
  'disputed',
  'returning',
]);

export function FactoryHome() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const orders = useDb((s) =>
    user ? s.orders.filter((o) => o.factoryId === user.id && ACTIVE_ORDER_STATUSES.has(o.status)) : [],
  );
  const listings = useDb((s) =>
    user
      ? s.listings.filter(
          (l) => l.factoryId === user.id && (l.status === 'under_review' || l.status === 'open'),
        )
      : [],
  );
  const offers = useDb((s) => s.offers);

  usePageTitle('Factory Home | Otter');

  if (!user) return null;

  const activeOrder = orders[orders.length - 1];

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>
          {t('core.greeting')}, {user.name}
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
          <span>{user.company}</span>
          <StatusPill status="verified" label={t('core.verified')} />
        </div>
      </div>

      <div className={styles.tickerCard}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <TrendUp size={18} color="#F2B705" />
          <span className={styles.tickerKicker}>STEEL SCRAP PRICE TODAY</span>
        </div>
        <strong className={styles.tickerValue}>₹28 – ₹32 / kg</strong>
        <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-paper-deep)' }}>
          Recent offers in your area. Sample prices for demo.
        </span>
      </div>

      {activeOrder ? (
        <div className={styles.card}>
          <div className={styles.rowBetween}>
            <strong>{activeOrder.id}</strong>
            <StatusPill status={activeOrder.status} />
          </div>
          <span>{formatKg(activeOrder.estimatedKg)}</span>
          <AppButton
            variant="secondary"
            onClick={() => navigate(`/factory/orders/${activeOrder.id}`)}
          >
            {t('core.trackOrder')}
          </AppButton>
        </div>
      ) : null}

      {listings.length > 0 ? (
        <div className={styles.stackSm}>
          <h2 className={styles.sectionTitle}>Your listings</h2>
          {listings.map((l) => {
            const count = offers.filter((o) => o.listingId === l.id && o.status === 'sent').length;
            return (
              <div key={l.id} className={styles.card}>
                <div className={styles.rowBetween}>
                  <strong>
                    {l.grade} · {formatKg(l.weightKg)}
                  </strong>
                  <StatusPill status={l.status} />
                </div>
                <span className={styles.muted}>
                  {l.date} ({l.slot}) · {count} offer(s)
                </span>
                {l.status === 'open' ? (
                  <AppButton
                    variant="secondary"
                    onClick={() => navigate(`/factory/offers/${l.id}`)}
                  >
                    View offers ({count})
                  </AppButton>
                ) : (
                  <span className={styles.muted}>Waiting for admin check.</span>
                )}
              </div>
            );
          })}
        </div>
      ) : !activeOrder ? (
        <EmptyState
          text={t('core.noScrap')}
          actionLabel={t('core.sellScrap')}
          onAction={() => navigate('/factory/sell/photos')}
        />
      ) : null}

      <StickyFooter>
        <AppButton fullWidthOnDesktop onClick={() => navigate('/factory/sell/photos')}>
          {t('core.sellScrap')}
        </AppButton>
      </StickyFooter>
    </div>
  );
}
