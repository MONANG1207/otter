import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { formatPrice } from '../../core/format';
import { parsePricePaise, parseWeightKg } from '../../core/parse';
import type { DisputeReason, Photo } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  EmptyState,
  NumberField,
  PhotoPicker,
  StickyFooter,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from '../factory/factory.module.css';

const SAMPLE_SLIPS = [
  { id: 'slip-2', src: '/samples/mixed.svg', label: 'Sample slip photo' },
  { id: 'issue-1', src: '/samples/heavy.svg', label: 'Sample issue photo' },
];

export function WeighCheck() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();

  const order = useDb((s) => s.orders.find((o) => o.id === orderId));

  const [weightText, setWeightText] = useState(order ? String(order.estimatedKg) : '');
  const [slipPhoto, setSlipPhoto] = useState<Photo[]>([]);
  const [matches, setMatches] = useState<'yes' | 'no'>('yes');
  const [reason, setReason] = useState<DisputeReason>('mixed');
  const [issuePhoto, setIssuePhoto] = useState<Photo[]>([]);
  const [nextAction, setNextAction] = useState<'newPrice' | 'return'>('newPrice');
  const [newPriceText, setNewPriceText] = useState('');
  const [error, setError] = useState('');

  usePageTitle('Weigh and check | Otter');

  if (!user || !order) {
    return (
      <EmptyState
        text="Order not found."
        actionLabel="Back to orders"
        onAction={() => navigate('/recycler/orders')}
      />
    );
  }

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedW = parseWeightKg(weightText, 'kg');
    if (!parsedW.ok) {
      setError('Enter a valid whole weight in kg.');
      return;
    }
    if (slipPhoto.length < 1) {
      setError('Add the weighbridge slip photo.');
      return;
    }

    if (matches === 'no') {
      if (issuePhoto.length < 1) {
        setError('Add a photo of the problem.');
        return;
      }
      if (nextAction === 'newPrice') {
        const parsedP = parsePricePaise(newPriceText);
        if (!parsedP.ok || parsedP.value >= order.pricePerKgPaise) {
          setError(`Enter a new price below ${formatPrice(order.pricePerKgPaise)}.`);
          return;
        }
        setError('');
        const ok = await run(() =>
          repo.submitCheck(
            user.id,
            order.id,
            { kg: parsedW.value, photo: slipPhoto[0] },
            {
              ok: false,
              reason,
              photo: issuePhoto[0],
              next: 'newPrice',
              pricePaise: parsedP.value,
            },
          ),
        );
        if (ok !== undefined || !error) {
          snack('New price sent to the factory.');
          navigate(`/recycler/orders/${order.id}`, { replace: true });
        }
        return;
      }

      setError('');
      await run(() =>
        repo.submitCheck(
          user.id,
          order.id,
          { kg: parsedW.value, photo: slipPhoto[0] },
          {
            ok: false,
            reason,
            photo: issuePhoto[0],
            next: 'return',
          },
        ),
      );
      snack('Return requested. Admin will decide.');
      navigate(`/recycler/orders/${order.id}`, { replace: true });
      return;
    }

    setError('');
    await run(() =>
      repo.submitCheck(
        user.id,
        order.id,
        { kg: parsedW.value, photo: slipPhoto[0] },
        { ok: true },
      ),
    );
    if (navigator.vibrate) navigator.vibrate(40);
    snack('Delivery confirmed.');
    navigate(`/recycler/orders/${order.id}`, { replace: true });
  };

  return (
    <form className={styles.formWrap} onSubmit={handleConfirm} noValidate>
      <h1 className={styles.title}>Weigh and check</h1>

      <NumberField
        label="Weight on your weighbridge (kg)"
        value={weightText}
        onChange={setWeightText}
        unit="kg"
        placeholder="1000"
      />

      <div className={styles.stackSm}>
        <span style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>Weight slip photo</span>
        <PhotoPicker photos={slipPhoto} onChange={setSlipPhoto} max={1} samples={SAMPLE_SLIPS} />
      </div>

      <ChoiceChips
        label="Is the scrap as described?"
        options={[
          { value: 'yes', label: 'Yes, matches' },
          { value: 'no', label: 'No, there is a problem' },
        ]}
        value={matches}
        onChange={(v) => setMatches(v as 'yes' | 'no')}
      />

      {matches === 'no' ? (
        <div className={styles.stackSm}>
          <ChoiceChips
            label="What is the problem?"
            options={[
              { value: 'wrongType', label: 'Wrong type' },
              { value: 'mixed', label: 'Mixed material' },
              { value: 'dirt', label: 'Too much dirt' },
              { value: 'other', label: 'Other' },
            ]}
            value={reason}
            onChange={(v) => setReason(v as DisputeReason)}
          />

          <span style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>Photo of problem</span>
          <PhotoPicker photos={issuePhoto} onChange={setIssuePhoto} max={1} samples={SAMPLE_SLIPS} />

          <ChoiceChips
            label="What do you want to do?"
            options={[
              { value: 'newPrice', label: 'Offer new price' },
              { value: 'return', label: 'Return load' },
            ]}
            value={nextAction}
            onChange={(v) => setNextAction(v as 'newPrice' | 'return')}
          />

          {nextAction === 'newPrice' ? (
            <NumberField
              label="New price per kg"
              value={newPriceText}
              onChange={setNewPriceText}
              mode="decimal"
              unit="₹ / kg"
              placeholder="25"
            />
          ) : null}
        </div>
      ) : null}

      {error ? <p style={{ color: 'var(--color-rust)', fontWeight: 500 }}>{error}</p> : null}

      <StickyFooter>
        <AppButton type="submit" busy={busy} fullWidthOnDesktop>
          {t('core.confirm')}
        </AppButton>
      </StickyFooter>
    </form>
  );
}
