import { Link } from 'react-router';
import { company } from '../../content/company';
import { JOB_COPY, jobs, visibleJobs } from '../../content/jobs';
import { usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function Careers() {
  usePageTitle('Careers at Otter');
  const today = new Date().toISOString().slice(0, 10);
  const openJobs = visibleJobs(jobs, today);

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>Help us make the scrap trade direct</h1>
        <p>
          We work with factories, recyclers and drivers, often on site. If you like solving
          practical problems with people, we would like to hear from you.
        </p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What the work is like</h2>
        <ul className={styles.list}>
          <li>You will meet the people who use what you build.</li>
          <li>The team is small, so your work is visible.</li>
          <li>We speak English, Hindi and Gujarati.</li>
          <li>Some roles need regular visits to factories and yards.</li>
        </ul>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Open positions</h2>
        {openJobs.length === 0 ? (
          <div className={styles.card}>
            <p>No open positions right now. You can still send us your resume.</p>
            {company.careersEmail ? (
              <a href={`mailto:${company.careersEmail}`} style={{ fontWeight: 600 }}>
                Email your resume
              </a>
            ) : null}
          </div>
        ) : (
          openJobs.map((j) => (
            <Link key={j.id} to={`/careers/${j.id}`} className={styles.rowLink}>
              <strong>{JOB_COPY[j.id]?.title ?? j.id}</strong>
              <span className={styles.muted}>
                {j.location} · {j.type} {j.salary ? `· ${j.salary}` : ''}
              </span>
            </Link>
          ))
        )}
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>How we hire</h2>
        <ol className={styles.list}>
          <li>Send your application.</li>
          <li>We call you for a short talk.</li>
          <li>You meet the team, or join a site visit.</li>
          <li>We tell you our decision, either way.</li>
        </ol>
      </section>

      <div className={`${styles.col} ${styles.note}`}>
        <p>Otter never asks for money for a job. If someone does, please tell us.</p>
      </div>
    </div>
  );
}
