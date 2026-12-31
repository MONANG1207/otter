import { useNavigate } from 'react-router';
import { cancellationFeeRupees, fares } from '../../core/config';
import { formatMoney } from '../../core/format';
import { fareFor } from '../../core/money';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function DriveWithUs() {
  const navigate = useNavigate();
  usePageTitle('Carry scrap loads near you | Otter');

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>Get loads near you</h1>
        <p>See the fare, the distance and the load before you accept.</p>
        <AppButton onClick={() => navigate('/login?role=driver')}>Join as a driver</AppButton>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Vehicles and fares</h2>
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
        <p>Example: 12 km by tempo pays {formatMoney(fareFor('Tempo', 12))}.</p>
        <p className={styles.muted}>Sample rates for demo.</p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>How a trip works</h2>
        <ol className={styles.list}>
          <li>Accept a job.</li>
          <li>Drive to the factory and enter the pickup code.</li>
          <li>Take loading photos and weigh the load.</li>
          <li>Drive to the recycler and enter the delivery code.</li>
          <li>Your fare is paid after the recycler confirms.</li>
        </ol>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Keep these ready</h2>
        <p>Driving licence; vehicle number; vehicle insurance; bank account number and IFSC.</p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>If a factory cancels</h2>
        <p>
          If the factory cancels after you accept the job, you receive{' '}
          {formatMoney(cancellationFeeRupees * 100)}.
        </p>
      </section>
    </div>
  );
}
