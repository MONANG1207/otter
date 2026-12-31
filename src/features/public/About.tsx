import { useNavigate } from 'react-router';
import { company, hasContactInfo } from '../../content/company';
import { AppButton, PersonRow, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function About() {
  const navigate = useNavigate();
  usePageTitle('About Otter');

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>We are making scrap selling direct and clear</h1>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Why we started</h2>
        <p>
          A factory’s steel scrap often passes through two or three dealers before it reaches a
          recycler. Each one takes a margin, and the factory rarely learns the real price. Otter
          connects the two directly and arranges the pickup.
        </p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What we believe</h2>
        <ul className={styles.list}>
          <li>The seller should see the price before deciding.</li>
          <li>Weight should be recorded at both ends.</li>
          <li>Money should move only when the load is confirmed.</li>
        </ul>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Where we work</h2>
        <p>We are starting in and around Ahmedabad, Gujarat.</p>
      </section>

      {company.team.length > 0 ? (
        <section className={styles.col}>
          <h2 className={styles.h2}>Team</h2>
          {company.team.map((m) => (
            <PersonRow key={m.name} name={m.name} detail={`${m.role} · ${m.line}`} />
          ))}
        </section>
      ) : null}

      {hasContactInfo(company) ? (
        <div className={styles.col}>
          <AppButton onClick={() => navigate('/contact')}>Contact us</AppButton>
        </div>
      ) : null}
    </div>
  );
}
