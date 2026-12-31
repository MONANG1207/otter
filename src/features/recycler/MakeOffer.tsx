import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { distanceKm } from '../../core/areas';
import { formatKg, formatMoney } from '../../core/format';
import { fareFor, vehicleFor } from '../../core/money';
import { parsePricePaise } from '../../core/parse';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  EmptyState,
  NumberField,
  StickyFooter,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from '../factory/factory.module.css';

export function MakeOffer() {
  const { t } = useTranslation();
  const { listingId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const listing = useDb((s) => s.listings.find((l) => l.id === listingId));

  const [priceText, setPriceText] = useState('30');
  const [validity, setValidity] = useState<'1h' | '3h' | 'tomorrow'>('3h');
  const [error, setError] = useState('');

  usePageTitle('Make offer | Otter');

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
  const vehicle = vehicleFor(listing.weightKg) ?? 'Tempo';
  const farePaise = fareFor(vehicle, km);
  const parsed = parsePricePaise(priceText);
  const scrapValuePaise = parsed.ok ? Math.round(listing.weightKg * parsed.value) : 0;
  const totalPayPaise = scrapValuePaise + farePaise;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsed.ok) {
      setError('Enter a valid price per kg.');
      return;
    }
    setError('');
    const offer = await run(() =>
      repo.sendOffer(user.id, {
        listingId: listing.id,
        pricePerKgPaise: parsed.value,
        validity,
      }),
    );
    if (offer) {
      snack('Offer sent. You will be told if it is accepted.');
      navigate('/recycler/orders', { replace: true });
    }
  };

  return (
    <form className={styles.formWrap} onSubmit={handleSend} noValidate>
      <h1 className={styles.title}>{t('core.makeOffer')}</h1>

      <div className={styles.card}>
        <strong>
          {listing.grade} · about {formatKg(listing.weightKg)}
        </strong>
        <span className={styles.muted}>
          {listing.area} · {km} km · {vehicle}
        </span>
      </div>

      <NumberField
        label="Your price per kg"
        value={priceText}
        onChange={(v) => {
          setPriceText(v);
          if (error) setError('');
        }}
        mode="decimal"
        unit="₹ / kg"
        error={error}
      />

      <ChoiceChips
        label="Offer valid for"
        options={[
          { value: '1h', label: '1 hour' },
          { value: '3h', label: '3 hours' },
          { value: 'tomorrow', label: 'Until tomorrow' },
        ]}
        value={validity}
        onChange={(v) => setValidity(v as '1h' | '3h' | 'tomorrow')}
      />

      <div className={styles.card}>
        <div className={styles.rowBetween}>
          <span className={styles.muted}>Scrap value (about {formatKg(listing.weightKg)})</span>
          <strong>{formatMoney(scrapValuePaise)}</strong>
        </div>
        <div className={styles.rowBetween}>
          <span className={styles.muted}>
            Transport fare ({km} km, {vehicle.toLowerCase()})
          </span>
          <strong>{formatMoney(farePaise)}</strong>
        </div>
        <hr style={{ border: 'none', borderTop: 'var(--border-thin)', margin: '4px 0' }} />
        <div className={styles.rowBetween}>
          <strong>Total you pay</strong>
          <strong style={{ fontSize: 'var(--text-section)' }}>{formatMoney(totalPayPaise)}</strong>
        </div>
      </div>

      <StickyFooter>
        <AppButton type="submit" busy={busy} fullWidthOnDesktop>
          {t('core.sendOffer')}
        </AppButton>
      </StickyFooter>
    </form>
  );
}
