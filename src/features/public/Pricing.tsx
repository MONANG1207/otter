import { useNavigate } from 'react-router';
import { cancellationFeeRupees, commissionRate, fares } from '../../core/config';
import { formatMoney } from '../../core/format';
import { depositFor, fareFor, settle } from '../../core/money';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function Pricing() {
  const navigate = useNavigate();
  usePageTitle('Pricing | Otter');

  const fare = fareFor('Tempo', 12);
  const deposit = depositFor(1000, 3000, fare);
  const s = settle({ kg: 1000, pricePaise: 3000, farePaise: fare, depositPaise: deposit });

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>What you pay, and what you receive</h1>
      </section>

      <section className={styles.col}>
        <div className={styles.card}>
          <strong>Factory</strong>
          <p>
            {Math.round(commissionRate * 100)}% of the scrap value, only when an order is
            completed. Posting is free.
          </p>
        </div>
        <div className={styles.card}>
          <strong>Recycler</strong>
          <p>The scrap value and the transport fare.</p>
        </div>
        <div className={styles.card}>
          <strong>Driver</strong>
          <p>Nothing. You receive the full fare.</p>
        </div>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Transport fares</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Carries up to</th>
                <th>Base fare</th>
                <th>Per km</th>
              </tr>
            </thead>
            <tbody>
              {(Object.entries(fares) as [keyof typeof fares, (typeof fares)[keyof typeof fares]][]).map(
                ([name, spec]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{spec.capacityTonnes} tonnes</td>
                    <td>{formatMoney(spec.base * 100)}</td>
                    <td>{formatMoney(spec.perKm * 100)}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>1,000 kg at ₹30 per kg, 12 km by tempo</h2>
        <div className={styles.card}>
          <div className={styles.kvRow}>
            <span>Scrap value</span>
            <strong>{formatMoney(s.valuePaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Transport fare</span>
            <strong>{formatMoney(s.driverPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Deposit paid by the recycler</span>
            <strong>{formatMoney(deposit)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Commission</span>
            <strong>{formatMoney(s.commissionPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Factory receives</span>
            <strong>{formatMoney(s.factoryPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Driver receives</span>
            <strong>{formatMoney(s.driverPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Recycler’s final cost</span>
            <strong>{formatMoney(s.finalCostPaise)}</strong>
          </div>
          <div className={styles.kvRow}>
            <span>Refund to the recycler</span>
            <strong>{formatMoney(s.refundPaise)}</strong>
          </div>
        </div>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Other charges</h2>
        <p>
          If a factory cancels after a driver has accepted, {formatMoney(cancellationFeeRupees * 100)}{' '}
          is charged and paid to the driver.
        </p>
      </section>

      <div className={`${styles.col} ${styles.note}`}>
        <p>Sample rates for demo. GST and TDS are not included.</p>
      </div>

      <div className={styles.col}>
        <AppButton onClick={() => navigate('/login')}>Get started</AppButton>
      </div>
    </div>
  );
}
