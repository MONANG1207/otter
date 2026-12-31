import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { parsePricePaise } from '../../core/parse';
import type { Slot } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  NumberField,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from './factory.module.css';

export function ChangeListing() {
  const { listingId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const listing = useDb((s) => s.listings.find((l) => l.id === listingId));

  usePageTitle('Change price or time | Otter');

  const [priceText, setPriceText] = useState(
    listing?.expectedPricePaise ? String(listing.expectedPricePaise / 100) : '',
  );
  const [date, setDate] = useState(listing?.date ?? new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState<Slot>(listing?.slot ?? 'morning');
  const [error, setError] = useState('');

  if (!user || !listing) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let expectedPricePaise: number | undefined;
    if (priceText.trim()) {
      const parsed = parsePricePaise(priceText);
      if (!parsed.ok) {
        setError('Enter a valid price per kg.');
        return;
      }
      expectedPricePaise = parsed.value;
    }
    setError('');
    await run(() => repo.editListing(user.id, listing.id, { expectedPricePaise, date, slot }));
    snack('Listing updated.');
    navigate(`/factory/offers/${listing.id}`, { replace: true });
  };

  return (
    <form className={styles.formWrap} onSubmit={handleSave} noValidate>
      <h1 className={styles.title}>Change price or time</h1>

      <NumberField
        label="Expected price per kg (optional)"
        value={priceText}
        onChange={setPriceText}
        mode="decimal"
        unit="₹ / kg"
        placeholder="30"
        error={error}
      />

      <div className={styles.stackSm}>
        <label htmlFor="edit-pickup-date" style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>
          Pickup date
        </label>
        <input
          id="edit-pickup-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{
            minHeight: '56px',
            padding: '0 16px',
            borderRadius: 'var(--radius)',
            border: 'var(--border-thin)',
            backgroundColor: 'var(--color-white)',
          }}
        />
      </div>

      <ChoiceChips
        label="Time slot"
        options={[
          { value: 'morning', label: 'Morning' },
          { value: 'afternoon', label: 'Afternoon' },
          { value: 'evening', label: 'Evening' },
        ]}
        value={slot}
        onChange={(v) => setSlot(v as Slot)}
      />

      <AppButton type="submit" busy={busy} fullWidthOnDesktop>
        Save changes
      </AppButton>
    </form>
  );
}
