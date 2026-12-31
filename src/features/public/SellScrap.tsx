import { Link, useNavigate } from 'react-router';
import { commissionRate } from '../../core/config';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function SellScrap() {
  const navigate = useNavigate();
  usePageTitle('Sell steel scrap directly to recyclers | Otter');

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>Sell your steel scrap at a price you can see</h1>
        <p>Post once. Recyclers send you their price per kg, and you choose which one to accept.</p>
        <AppButton onClick={() => navigate('/login?role=factory')}>Sell scrap</AppButton>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What you get</h2>
        <ul className={styles.list}>
          <li>Compare offers side by side before you decide.</li>
          <li>See the amount you will receive, after commission, on every offer.</li>
          <li>Pickup by a nearby driver, with name and vehicle number.</li>
          <li>Weight slip photos from pickup and delivery.</li>
          <li>The recycler’s deposit is held before the driver is sent.</li>
        </ul>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>How to sell</h2>
        <ol className={styles.list}>
          <li>Add 1 to 4 photos of the scrap.</li>
          <li>Choose the grade and enter the approximate weight.</li>
          <li>Choose the pickup date and time.</li>
          <li>Accept the offer you like.</li>
          <li>Tell the driver your pickup code when they arrive.</li>
          <li>Receive your money after the recycler confirms delivery.</li>
        </ol>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What you can sell</h2>
        <p>Mixed steel, Heavy melting, Turnings, Cut pieces.</p>
        <Link to="/scrap-types">See scrap types</Link>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Keep these ready</h2>
        <p>GST number; pickup address; bank account number and IFSC; invoice and e-way bill for the load.</p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What it costs</h2>
        <p>
          Posting is free. Otter takes {Math.round(commissionRate * 100)}% of the scrap value when
          the order is completed. The recycler pays for transport.
        </p>
        <Link to="/pricing">See pricing</Link>
      </section>
    </div>
  );
}
