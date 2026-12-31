import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { distanceKm } from '../../core/areas';
import { formatKg, formatMoney, formatPrice } from '../../core/format';
import { fareFor, settle, vehicleFor } from '../../core/money';
import type { Offer } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb, useNow } from '../../data/store';
import {
  AppButton,
  ConfirmSheet,
  EmptyState,
  StatusPill,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from './factory.module.css';

export function Offers() {
  const { t } = useTranslation();
  const { listingId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const now = useNow(1000);
  const { run, busy } = useAction();

  const listing = useDb((s) => s.listings.find((l) => l.id === listingId));
  const offers = useDb((s) =>
    s.offers
      .filter((o) => o.listingId === listingId && o.status === 'sent')
      .sort((a, b) => b.pricePerKgPaise - a.pricePerKgPaise || a.validUntil - b.validUntil),
  );
  const users = useDb((s) => s.users);

  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  usePageTitle('Offers for your scrap | Otter');

  if (!user || !listing) {
    return (
      <EmptyState
        text="Listing not found."
        actionLabel="Back to Home"
        onAction={() => navigate('/factory')}
      />
    );
  }

  const bestLivePrice = offers.find((o) => o.validUntil > now)?.pricePerKgPaise;

  const handleAccept = async () => {
    if (!selectedOffer) return;
    const order = await run(() => repo.acceptOffer(user.id, selectedOffer.id));
    setSelectedOffer(null);
    if (order) {
      snack('Offer accepted.');
      navigate(`/factory/orders/${order.id}`, { replace: true });
    }
  };

  const selectedRecycler = selectedOffer
    ? users.find((u) => u.id === selectedOffer.recyclerId)
    : undefined;

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Offers for your scrap</h1>

      <div className={styles.card}>
        <div className={styles.rowBetween}>
          <strong>
            {listing.grade} · {formatKg(listing.weightKg)}
          </strong>
          <StatusPill status={listing.status} />
        </div>
        <span className={styles.muted}>
          {listing.date} · {listing.slot} · {listing.area}
        </span>
        {listing.expectedPricePaise ? (
          <span className={styles.muted}>
            Expected price: {formatPrice(listing.expectedPricePaise)}
          </span>
        ) : null}
        <AppButton
          variant="secondary"
          onClick={() => navigate(`/factory/offers/${listing.id}/edit`)}
        >
          Change price or time
        </AppButton>
      </div>

      {offers.length === 0 ? (
        <EmptyState
          text="Waiting for offers. Recyclers have been notified."
          actionLabel="Change price or time"
          onAction={() => navigate(`/factory/offers/${listing.id}/edit`)}
        />
      ) : (
        <div className={styles.stackSm}>
          {offers.map((offer) => {
            const recycler = users.find((u) => u.id === offer.recyclerId);
            const km = recycler ? distanceKm(listing.area, recycler.area) : 12;
            const vehicle = vehicleFor(listing.weightKg) ?? 'Tempo';
            const fare = fareFor(vehicle, km);
            const preview = settle({
              kg: listing.weightKg,
              pricePaise: offer.pricePerKgPaise,
              farePaise: fare,
              depositPaise: 0,
            });
            const expired = offer.validUntil <= now;
            const isBest = !expired && offer.pricePerKgPaise === bestLivePrice;
            const validTime = new Intl.DateTimeFormat('en-IN', {
              hour: 'numeric',
              minute: '2-digit',
            }).format(offer.validUntil);

            return (
              <div key={offer.id} className={`${styles.card} ${isBest ? styles.cardHighlight : ''}`}>
                <div className={styles.rowBetween}>
                  <div>
                    <strong>{recycler?.company ?? 'Recycler'}</strong>
                    <div className={styles.muted}>
                      {km} km · Rating {recycler?.rating ?? 4.5}
                    </div>
                  </div>
                  <StatusPill status="verified" label={t('core.verified')} />
                </div>

                <div className={styles.rowBetween}>
                  <strong style={{ fontSize: 'var(--text-display)', fontWeight: 600 }}>
                    {formatPrice(offer.pricePerKgPaise)}
                  </strong>
                  {isBest ? <StatusPill status="open" label="Highest price" /> : null}
                </div>

                <span>You receive about {formatMoney(preview.factoryPaise)}</span>
                <span className={styles.muted}>
                  {expired ? 'Expired' : `Valid till ${validTime}`}
                </span>

                {!expired ? (
                  <AppButton onClick={() => setSelectedOffer(offer)}>
                    {t('core.acceptOffer')}
                  </AppButton>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmSheet
        open={Boolean(selectedOffer)}
        title={
          selectedOffer
            ? `Accept ${formatPrice(selectedOffer.pricePerKgPaise)} from ${selectedRecycler?.company ?? 'Recycler'}?`
            : ''
        }
        body="Pickup will be arranged."
        confirmLabel="Accept"
        busy={busy}
        onConfirm={handleAccept}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}
