import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { commissionRate } from '../../core/config';
import { formatMoney } from '../../core/format';
import { depositFor, fareFor, settle } from '../../core/money';
import { createSeed } from '../../data/seed';
import { useUser } from '../../data/session';
import { AppButton, usePageTitle } from '../shared/components';
import { roleHome } from '../shared/layout/guard';
import { OrderSlip } from '../shared/orderSlip/OrderSlip';
import { FAQ_ITEMS } from '../../content/faq';
import styles from './public.module.css';

const SAMPLE_SEED = createSeed(1_770_000_000_000);
const SAMPLE_ORDER = SAMPLE_SEED.orders.find((o) => o.id === 'SCR-1041')!;
const SAMPLE_LISTING = SAMPLE_SEED.listings.find((l) => l.id === 'LST-1041')!;

export function Home() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();

  usePageTitle('Otter: sell steel scrap directly to recyclers');

  const ctaPath = user ? roleHome(user.role) : '/login';

  const fare = fareFor('Tempo', 12);
  const dep = depositFor(1000, 3000, fare);
  const example = settle({ kg: 1000, pricePaise: 3000, farePaise: fare, depositPaise: dep });

  return (
    <div className={styles.page}>
      <section className={styles.split}>
        <div className={styles.col}>
          <h1 className={styles.h1}>Factory se recycler, seedha.</h1>
          <p>
            Sell your factory's steel scrap directly to recyclers. Compare prices, get it picked
            up, and see the weight at both ends.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)', alignItems: 'center' }}>
            <AppButton onClick={() => navigate(ctaPath)}>{t('core.getStarted')}</AppButton>
            <Link to="/how-it-works" style={{ fontWeight: 600 }}>
              See how it works
            </Link>
          </div>
        </div>

        <div>
          <p className={styles.muted} style={{ marginBottom: 'var(--space-8)' }}>
            Sample order
          </p>
          <OrderSlip order={SAMPLE_ORDER} listing={SAMPLE_LISTING} viewer="factory" />
        </div>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Today, scrap changes hands many times</h2>
        <div className={styles.card}>
          <strong>Factory → Small dealer → Bigger dealer → Recycler</strong>
        </div>
        <ul className={styles.list}>
          <li>Every middleman takes a margin.</li>
          <li>The factory does not know the real price.</li>
          <li>Weighing and payment are often unclear.</li>
        </ul>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>With Otter, it goes direct</h2>
        <div className={styles.card}>
          <strong>Factory → Recycler (nearby driver)</strong>
        </div>
        <ol className={styles.list}>
          <li>Post your scrap with photos and weight.</li>
          <li>Recyclers send their price per kg. You choose.</li>
          <li>A nearby driver picks up the load.</li>
          <li>It is weighed at both ends. Money is released after delivery is confirmed.</li>
        </ol>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Choose what you want to do</h2>
        <Link to="/sell-scrap" className={styles.rowLink}>
          <strong>I have scrap to sell</strong>
          <span className={styles.muted}>For factories and workshops</span>
        </Link>
        <Link to="/buy-scrap" className={styles.rowLink}>
          <strong>I buy scrap</strong>
          <span className={styles.muted}>For recyclers and re-rolling mills</span>
        </Link>
        <Link to="/drive-with-us" className={styles.rowLink}>
          <strong>I carry loads</strong>
          <span className={styles.muted}>For tempo, truck and trailer drivers</span>
        </Link>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What a 1,000 kg order looks like</h2>
        <div className={styles.card}>
          <div className={styles.kvRow}>
            <span>Scrap value at ₹30 per kg</span>
            <strong>{formatMoney(example.valuePaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Otter commission ({Math.round(commissionRate * 100)}%)</span>
            <strong>{formatMoney(example.commissionPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Factory receives</span>
            <strong>{formatMoney(example.factoryPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Transport, 12 km by tempo, paid by the recycler</span>
            <strong>{formatMoney(example.driverPaise)}</strong>
          </div>
        </div>
        <p className={styles.muted}>Sample figures for demo. GST and TDS are not included.</p>
        <Link to="/pricing" style={{ fontWeight: 600 }}>
          See pricing
        </Link>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Questions</h2>
        {FAQ_ITEMS.slice(0, 4).map((item) => (
          <details key={item.q} className={styles.faqItem}>
            <summary className={styles.faqSummary}>{item.q}</summary>
            <p className={styles.faqBody}>{item.a}</p>
          </details>
        ))}
        <Link to="/help" style={{ fontWeight: 600 }}>
          All questions
        </Link>
      </section>
    </div>
  );
}
