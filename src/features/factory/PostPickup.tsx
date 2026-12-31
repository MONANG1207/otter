import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';
import { formatKg } from '../../core/format';
import { parseWeightKg } from '../../core/parse';
import type { Slot } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  AppTextField,
  ChoiceChips,
  StepBar,
  StickyFooter,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from './factory.module.css';

function isoDateOffset(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function PostPickup() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const draft = useDb((s) => (user ? s.drafts[user.id] : undefined));

  usePageTitle('Pickup details | Otter');

  const today = isoDateOffset(0);
  const tomorrow = isoDateOffset(1);
  const [address, setAddress] = useState(user?.address ?? '');
  const [dateChoice, setDateChoice] = useState<'today' | 'tomorrow' | 'custom'>('tomorrow');
  const [customDate, setCustomDate] = useState(tomorrow);
  const [slot, setSlot] = useState<Slot>(draft?.slot ?? 'morning');

  if (!user) return null;
  if (!draft || draft.photos.length === 0) {
    return <Navigate to="/factory/sell/photos" replace />;
  }

  const parsedWeight = parseWeightKg(draft.weightText, draft.unit);
  if (!parsedWeight.ok) {
    return <Navigate to="/factory/sell/details" replace />;
  }

  const chosenDate =
    dateChoice === 'today' ? today : dateChoice === 'tomorrow' ? tomorrow : customDate;

  const handlePost = async () => {
    const created = await run(() =>
      repo.postListing(user.id, {
        grade: draft.grade ?? 'mixed',
        weightKg: parsedWeight.value,
        photos: draft.photos,
        address: address || user.area,
        area: user.area,
        date: chosenDate,
        slot,
      }),
    );
    if (created) {
      snack('Posted. Admin will check it, then recyclers can send prices.');
      navigate('/factory', { replace: true });
    }
  };

  return (
    <div className={styles.formWrap}>
      <div className={styles.stackSm}>
        <StepBar current={3} total={3} label="Pickup" />
        <h1 className={styles.title}>Pickup details</h1>
      </div>

      <AppTextField label="Pickup address" value={address} onChange={setAddress} />

      <ChoiceChips
        label="Pickup date"
        options={[
          { value: 'today', label: 'Today' },
          { value: 'tomorrow', label: 'Tomorrow' },
          { value: 'custom', label: 'Pick a date' },
        ]}
        value={dateChoice}
        onChange={(v) => setDateChoice(v as 'today' | 'tomorrow' | 'custom')}
      />

      {dateChoice === 'custom' ? (
        <div className={styles.stackSm}>
          <label htmlFor="custom-pickup-date" style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>
            Date
          </label>
          <input
            id="custom-pickup-date"
            type="date"
            min={today}
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            style={{
              minHeight: '56px',
              padding: '0 16px',
              borderRadius: 'var(--radius)',
              border: 'var(--border-thin)',
              backgroundColor: 'var(--color-white)',
            }}
          />
        </div>
      ) : null}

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

      <div className={styles.card}>
        <strong>Summary</strong>
        <span>
          {draft.grade ?? 'mixed'} · {formatKg(parsedWeight.value)}
        </span>
        <span className={styles.muted}>
          {chosenDate} · {slot}
        </span>
        <span className={styles.muted}>{address || user.area}</span>
      </div>

      <StickyFooter>
        <AppButton fullWidthOnDesktop busy={busy} onClick={handlePost}>
          {t('core.postScrap')}
        </AppButton>
      </StickyFooter>
    </div>
  );
}
