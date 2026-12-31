import { Link } from 'react-router';
import { company, hasContactInfo } from '../../content/company';
import { usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function Terms() {
  usePageTitle('Terms | Otter');
  return (
    <div className={styles.page}>
      <div className={`${styles.col} ${styles.note}`}>
        <strong>Draft for demo. Not yet reviewed by a lawyer.</strong>
      </div>
      <div className={styles.col}>
        <h1 className={styles.h1}>Terms</h1>
        <p><strong>1. What Otter does.</strong> Otter helps factories, recyclers and drivers find each other and complete an order. The sale is between the factory and the recycler.</p>
        <p><strong>2. Your account.</strong> Give correct details. Keep your codes private. Accounts are checked before use and can be stopped for false details.</p>
        <p><strong>3. Factories.</strong> You must own the scrap or have the right to sell it. Photos, grade and weight must be honest. Banned or hazardous material is not allowed.</p>
        <p><strong>4. Recyclers.</strong> You must hold the authorisation needed for your work. An accepted offer must be followed by the deposit.</p>
        <p><strong>5. Drivers.</strong> You must hold a valid licence and insurance, and carry only the load shown in the order.</p>
        <p><strong>6. Price, weight and payment.</strong> As explained on the Pricing and How it works pages.</p>
        <p><strong>7. Disputes.</strong> Otter reviews the photos and weight slips and decides the accepted weight.</p>
        <p><strong>8. Documents and tax.</strong> Each party is responsible for its own invoices, e-way bills and taxes.</p>
        <p><strong>9. Demo version.</strong> Orders and payments on this version are not real.</p>
      </div>
    </div>
  );
}

export function Privacy() {
  usePageTitle('Privacy | Otter');
  return (
    <div className={styles.page}>
      <div className={`${styles.col} ${styles.note}`}>
        <strong>Draft for demo. Not yet reviewed by a lawyer.</strong>
      </div>
      <div className={styles.col}>
        <h1 className={styles.h1}>Privacy</h1>
        <p><strong>1. This demo.</strong> Everything you enter stays in this browser on this device. It is not sent to Otter. “Reset demo data” removes your changes.</p>
        <p><strong>2. What we would collect in the live service.</strong> Name, mobile number, company and GST details, address, bank details, vehicle details, photos and order history.</p>
        <p><strong>3. Why.</strong> To check accounts, complete orders, make payments and solve disputes.</p>
        <p><strong>4. Who can see it.</strong> The other people in your order see only what they need. A factory’s phone number and exact address are hidden until the deposit is paid.</p>
        <p><strong>5. Job applications.</strong> The careers form opens your own email or WhatsApp. This website does not keep a copy.</p>
        <p><strong>6. Tracking.</strong> This demo uses no advertising, analytics or tracking.</p>
        <p>
          <strong>7. Questions.</strong>{' '}
          {hasContactInfo(company) ? <Link to="/contact">Contact us</Link> : 'See our Help page.'}
        </p>
      </div>
    </div>
  );
}

export function RefundPolicy() {
  usePageTitle('Refund and cancellation | Otter');
  return (
    <div className={styles.page}>
      <div className={`${styles.col} ${styles.note}`}>
        <strong>Draft for demo. Not yet reviewed by a lawyer.</strong>
      </div>
      <div className={styles.col}>
        <h1 className={styles.h1}>Refund and cancellation</h1>
        <p><strong>1. Extra deposit.</strong> After the final weight is accepted, the recycler gets back whatever is left after the scrap value and the fare.</p>
        <p><strong>2. If the cost is higher than the deposit.</strong> The recycler pays the difference before the order is settled.</p>
        <p><strong>3. Factory cancels.</strong> Free before a driver accepts. After a driver accepts, ₹500 is taken from the factory’s next payout and paid to the driver. The recycler’s full deposit is returned.</p>
        <p><strong>4. Driver cancels.</strong> The job goes back to the job list. The factory and recycler pay nothing extra.</p>
        <p><strong>5. Returned load.</strong> Otter decides who was at fault, and that side pays the fares.</p>
        <p><strong>6. Demo version.</strong> No real money is taken or refunded.</p>
      </div>
    </div>
  );
}
