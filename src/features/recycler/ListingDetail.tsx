import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { distanceKm } from '../../core/areas';
import { formatKg, formatPrice } from '../../core/format';
import { useUser } from '../../data/session';
import { useDb } from '../../data/store';
import { AppButton, EmptyState, StickyFooter, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

export function ListingDetail() {
  const { t } = useTranslation();
  const { listingId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const listing = useDb((s) => s.listings.find((l) => l.id === listingId));
  const factory = useDb((s) => s.users.find((u) => u.id === listing?.factoryId));

  usePageTitle('Listing details | Otter');

  if (!user || !listing) {
    return (
      <EmptyState
        text="Listing not found."
        actionLabel="Back to Home"
        onAction={() => navigate('/recycler')}
      />
    );
  }

  const km = distanceKm(listing.area, user.area);

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>
        {listing.grade} · about {formatKg(listing.weightKg)}
      </h1>

      <div className={styles.thumbRow}>
        {listing.photos.map((p, idx) => (
          <img
            key={p.id}
            src={p.src}
            alt={`${listing.grade} photo ${idx + 1}`}
            style={{
              width: '160px',
              height: '120px',
              objectFit: 'cover',
              borderRadius: 'var(--radius)',
              border: 'var(--border-thin)',
            }}
          />
        ))}
      </div>

      <div className={styles.card}>
        <span>
          Area: {listing.area} ({km} km from you)
        </span>
        <span>
          Pickup: {listing.date} ({listing.slot})
        </span>
        <span>Factory rating: {factory?.rating ?? 4.5}</span>
        {listing.expectedPricePaise ? (
          <span>Expected price: {formatPrice(listing.expectedPricePaise)}</span>
        ) : null}
        <span className={styles.muted}>
          Factory phone and exact address are shared after your offer is accepted and deposit is paid.
        </span>
      </div>

      <StickyFooter>
        <AppButton
          fullWidthOnDesktop
          onClick={() => navigate(`/recycler/listing/${listing.id}/offer`)}
        >
          {t('core.makeOffer')}
        </AppButton>
      </StickyFooter>
    </div>
  );
}
