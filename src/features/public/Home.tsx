import { ArrowRight, Factory, Recycle, Truck } from '@phosphor-icons/react';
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
          <span className={styles.kicker}>DIRECT STEEL SCRAP TRADE · AHMEDABAD</span>
          <h1 className={styles.h1}>Factory se recycler, seedha.</h1>
          <p className={styles.lead}>
            Sell your factory's steel scrap directly to recyclers. Compare prices, get it picked
            up, and see the weight at both ends.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)', alignItems: 'center', marginTop: 'var(--space-8)' }}>
            <AppButton onClick={() => navigate(ctaPath)}>{t('core.getStarted')}</AppButton>
            <Link to="/how-it-works" style={{ fontWeight: 600 }}>
              See how it works
            </Link>
          </div>
        </div>

        <div>
          <span className={styles.kicker} style={{ display: 'block', marginBottom: 'var(--space-8)' }}>
            SAMPLE ORDER
          </span>
          <OrderSlip order={SAMPLE_ORDER} listing={SAMPLE_LISTING} viewer="factory" />
        </div>
      </section>

      <hr className={styles.dividerRule} />

      <section className={styles.col}>
        <span className={styles.kicker}>THE PROBLEM TODAY</span>
        <h2 className={styles.h2}>Today, scrap changes hands many times</h2>
        <div className={styles.diagramBox}>
          <svg viewBox="0 0 640 96" width="100%" role="img" aria-label="Factory to small dealer to bigger dealer to recycler">
            <line x1="80" y1="42" x2="560" y2="42" stroke="#DAD6CE" strokeWidth="3" />
            <circle cx="80" cy="42" r="10" fill="#17324D" />
            <text x="80" y="74" textAnchor="middle" fontSize="13" fontWeight="600" fill="#17324D">Factory</text>
            <circle cx="240" cy="42" r="8" fill="#A6431F" />
            <text x="240" y="20" textAnchor="middle" fontSize="11" fontWeight="600" fill="#A6431F">margin</text>
            <text x="240" y="74" textAnchor="middle" fontSize="13" fontWeight="500" fill="#5B6670">Small dealer</text>
            <circle cx="400" cy="42" r="8" fill="#A6431F" />
            <text x="400" y="20" textAnchor="middle" fontSize="11" fontWeight="600" fill="#A6431F">margin</text>
            <text x="400" y="74" textAnchor="middle" fontSize="13" fontWeight="500" fill="#5B6670">Bigger dealer</text>
            <circle cx="560" cy="42" r="10" fill="#17324D" />
            <text x="560" y="74" textAnchor="middle" fontSize="13" fontWeight="600" fill="#17324D">Recycler</text>
          </svg>
        </div>
        <ul className={styles.list}>
          <li>Every middleman takes a margin.</li>
          <li>The factory does not know the real price.</li>
          <li>Weighing and payment are often unclear.</li>
        </ul>
      </section>

      <section className={styles.col}>
        <span className={styles.kicker}>WITH OTTER</span>
        <h2 className={styles.h2}>With Otter, it goes direct</h2>
        <div className={styles.diagramBox}>
          <svg viewBox="0 0 640 96" width="100%" role="img" aria-label="Factory to recycler via nearby driver">
            <line x1="90" y1="44" x2="550" y2="44" stroke="#17324D" strokeWidth="4" />
            <circle cx="90" cy="44" r="11" fill="#F2B705" stroke="#17324D" strokeWidth="3" />
            <text x="90" y="76" textAnchor="middle" fontSize="13" fontWeight="600" fill="#17324D">Factory</text>
            <rect x="255" y="26" width="130" height="24" rx="12" fill="#FBF1CC" stroke="#17324D" strokeWidth="1.5" />
            <text x="320" y="42" textAnchor="middle" fontSize="12" fontWeight="600" fill="#17324D">nearby driver</text>
            <circle cx="550" cy="44" r="11" fill="#1F7A4D" stroke="#17324D" strokeWidth="3" />
            <text x="550" y="76" textAnchor="middle" fontSize="13" fontWeight="600" fill="#17324D">Recycler</text>
          </svg>
        </div>
        <ol className={styles.list}>
          <li>Post your scrap with photos and weight.</li>
          <li>Recyclers send their price per kg. You choose.</li>
          <li>A nearby driver picks up the load.</li>
          <li>It is weighed at both ends. Money is released after delivery is confirmed.</li>
        </ol>
      </section>

      <hr className={styles.dividerRule} />

      <section className={styles.col}>
        <span className={styles.kicker}>WHO IT IS FOR</span>
        <h2 className={styles.h2}>Choose what you want to do</h2>
        <Link to="/sell-scrap" className={styles.rowLink}>
          <div className={styles.rowLinkMain}>
            <Factory size={24} />
            <div>
              <strong style={{ display: 'block' }}>I have scrap to sell</strong>
              <span className={styles.muted}>For factories and workshops</span>
            </div>
          </div>
          <ArrowRight size={20} />
        </Link>
        <Link to="/buy-scrap" className={styles.rowLink}>
          <div className={styles.rowLinkMain}>
            <Recycle size={24} />
            <div>
              <strong style={{ display: 'block' }}>I buy scrap</strong>
              <span className={styles.muted}>For recyclers and re-rolling mills</span>
            </div>
          </div>
          <ArrowRight size={20} />
        </Link>
        <Link to="/drive-with-us" className={styles.rowLink}>
          <div className={styles.rowLinkMain}>
            <Truck size={24} />
            <div>
              <strong style={{ display: 'block' }}>I carry loads</strong>
              <span className={styles.muted}>For tempo, truck and trailer drivers</span>
            </div>
          </div>
          <ArrowRight size={20} />
        </Link>
      </section>

      <section className={styles.col}>
        <span className={styles.kicker}>WORKED EXAMPLE</span>
        <h2 className={styles.h2}>What a 1,000 kg order looks like</h2>
        <div className={`${styles.card} tabular`}>
          <div className={styles.kvRow}>
            <span>Scrap value at ₹30 per kg</span>
            <strong>{formatMoney(example.valuePaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Otter commission ({Math.round(commissionRate * 100)}%)</span>
            <strong>{formatMoney(example.commissionPaise)}</strong>
          </div>
          <div className={`${styles.kvRow} ${styles.kvRowHighlight}`}>
            <strong>Factory receives</strong>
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
        <span className={styles.kicker}>COMMON QUESTIONS</span>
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
