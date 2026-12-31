import { useNavigate } from 'react-router';
import { depositBuffer, weightToleranceKg, weightTolerancePercent } from '../../core/config';
import { formatMoney } from '../../core/format';
import { depositFor, fareFor, settle } from '../../core/money';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function BuyScrap() {
  const navigate = useNavigate();
  usePageTitle('Buy steel scrap directly from factories | Otter');

  const fare = fareFor('Tempo', 12);
  const dep = depositFor(1000, 3000, fare);
  const s = settle({ kg: 1000, pricePaise: 3000, farePaise: fare, depositPaise: dep });

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>Buy steel scrap straight from factories</h1>
        <p>See photos, grade, weight and distance. Offer your own price per kg.</p>
        <AppButton onClick={() => navigate('/login?role=recycler')}>Find scrap</AppButton>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What you get</h2>
        <ul className={styles.list}>
          <li>Listings are checked by our team before you see them.</li>
          <li>Filter by grade and by distance.</li>
          <li>The total cost, with transport, is shown before you send an offer.</li>
          <li>Pickup is arranged for you.</li>
          <li>You check the weight and quality before the money is released.</li>
        </ul>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>How to buy</h2>
        <ol className={styles.list}>
          <li>Open a listing and look at the photos.</li>
          <li>Enter your price per kg and send the offer.</li>
          <li>If the factory accepts, pay the deposit.</li>
          <li>Track the driver to your yard.</li>
          <li>Tell the driver your delivery code when the load arrives.</li>
          <li>Weigh the load, check it and confirm.</li>
        </ol>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>How the deposit works</h2>
        <p>
          The deposit is the estimated scrap value plus {Math.round(depositBuffer * 100)}%, plus
          the transport fare. It is released only after you confirm delivery. Anything extra is
          refunded.
        </p>
        <p className={styles.muted}>
          1,000 kg at ₹30, 12 km by tempo: deposit {formatMoney(dep)}, final cost{' '}
          {formatMoney(s.finalCostPaise)}, refund {formatMoney(s.refundPaise)}.
        </p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>If something is wrong</h2>
        <p>
          If the two weights differ by more than {weightToleranceKg} kg or{' '}
          {weightTolerancePercent * 100}%, whichever is larger, the payment is held and our team
          decides. If the scrap is not as described, you can offer a new price or return the load.
        </p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Keep these ready</h2>
        <p>GST number; recycling authorisation; yard address; bank account number and IFSC.</p>
      </section>
    </div>
  );
}
