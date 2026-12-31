import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { formatMoney } from '../../core/format';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import { AppButton, EmptyState, snack, useAction, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

const METHODS = [
  { id: 'upi', label: 'UPI', sub: 'Instant demo payment' },
  { id: 'netbanking', label: 'Net banking', sub: 'Bank transfer (demo)' },
  { id: 'card', label: 'Card', sub: 'Debit or credit card (demo)' },
] as const;

export function PayDeposit() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const user = useUser();
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const order = useDb((s) => s.orders.find((o) => o.id === orderId));
  const [processing, setProcessing] = useState(false);

  usePageTitle('Pay deposit | Otter');

  if (!user || !order) {
    return (
      <EmptyState
        text="Order not found."
        actionLabel="Back to orders"
        onAction={() => navigate('/recycler/orders')}
      />
    );
  }

  const pay = async (method: 'upi' | 'netbanking' | 'card') => {
    if (processing || busy) return;
    setProcessing(true);
    await new Promise((r) => window.setTimeout(r, 1000));
    await run(() => repo.payDeposit(user.id, order.id, method));
    setProcessing(false);
    snack('Deposit received.');
    navigate(`/recycler/orders/${order.id}`, { replace: true });
  };

  return (
    <div className={styles.formWrap}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>{t('core.payDeposit')}</h1>
        <span className={styles.muted}>{t('core.demoPayment')}</span>
      </div>

      <div className={styles.card}>
        <span className={styles.muted}>Deposit amount for {order.id}</span>
        <strong style={{ fontSize: 'var(--text-display)', fontWeight: 600 }}>
          {formatMoney(order.depositPaise)}
        </strong>
      </div>

      {processing ? (
        <div className={styles.noteCard}>
          <strong>Processing...</strong>
        </div>
      ) : (
        <div className={styles.stackSm}>
          {METHODS.map((m) => (
            <AppButton
              key={m.id}
              variant="secondary"
              busy={busy}
              onClick={() => pay(m.id)}
            >
              {m.label} — {m.sub}
            </AppButton>
          ))}
        </div>
      )}
    </div>
  );
}
