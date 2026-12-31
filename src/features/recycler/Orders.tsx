import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { formatKg, formatMoney, formatPrice } from '../../core/format';
import { useUser } from '../../data/session';
import { useDb } from '../../data/store';
import { AppButton, EmptyState, StatusPill, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

export function RecyclerOrders() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const orders = useDb((s) =>
    user ? s.orders.filter((o) => o.recyclerId === user.id).reverse() : [],
  );
  const offers = useDb((s) =>
    user ? s.offers.filter((o) => o.recyclerId === user.id).reverse() : [],
  );
  const listings = useDb((s) => s.listings);

  usePageTitle('Recycler Orders | Otter');

  if (!user) return null;

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          text="No orders yet."
          actionLabel="Find scrap"
          onAction={() => navigate('/recycler')}
        />
      ) : (
        <div className={styles.stackSm}>
          {orders.map((order) => (
            <div key={order.id} className={styles.card}>
              <div className={styles.rowBetween}>
                <strong>{order.id}</strong>
                <StatusPill status={order.status} />
              </div>
              <span>
                {formatKg(order.acceptedKg ?? order.estimatedKg)} · {formatPrice(order.pricePerKgPaise)}
              </span>
              {order.status === 'offer_accepted' ? (
                <AppButton onClick={() => navigate(`/recycler/orders/${order.id}/pay`)}>
                  {t('core.payDeposit')} ({formatMoney(order.depositPaise)})
                </AppButton>
              ) : order.status === 'delivered' ? (
                <AppButton onClick={() => navigate(`/recycler/orders/${order.id}/check`)}>
                  Weigh and check
                </AppButton>
              ) : (
                <AppButton
                  variant="secondary"
                  onClick={() => navigate(`/recycler/orders/${order.id}`)}
                >
                  Open order
                </AppButton>
              )}
            </div>
          ))}
        </div>
      )}

      {offers.length > 0 ? (
        <div className={styles.stackSm}>
          <h2 className={styles.sectionTitle}>Offers sent</h2>
          {offers.map((offer) => {
            const listing = listings.find((l) => l.id === offer.listingId);
            const label =
              offer.status === 'accepted'
                ? 'Accepted'
                : offer.status === 'closed'
                  ? 'Not chosen'
                  : 'Waiting for answer';
            return (
              <div key={offer.id} className={styles.card}>
                <div className={styles.rowBetween}>
                  <strong>{formatPrice(offer.pricePerKgPaise)}</strong>
                  <span className={styles.muted}>{label}</span>
                </div>
                <span className={styles.muted}>
                  {listing ? `${listing.grade} · ${formatKg(listing.weightKg)} · ${listing.area}` : offer.listingId}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
