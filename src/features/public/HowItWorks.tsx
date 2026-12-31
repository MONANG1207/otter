import { useNavigate } from 'react-router';
import { AppButton, StatusPill, usePageTitle } from '../shared/components';
import styles from './public.module.css';

const STEPS = [
  { title: 'Post', actor: 'Factory', desc: 'Photos, grade, approximate weight and pickup time.' },
  { title: 'Check', actor: 'Otter', desc: 'Our team checks the listing before recyclers see it.' },
  { title: 'Offers', actor: 'Recycler', desc: 'Recyclers send a price per kg. The factory accepts one.' },
  { title: 'Deposit', actor: 'Recycler', desc: 'The recycler pays a deposit. It is held until delivery is confirmed.' },
  { title: 'Pickup', actor: 'Driver', desc: 'The factory gives the driver a 6-digit code. The load is photographed and weighed.' },
  { title: 'Delivery', actor: 'Driver and Recycler', desc: 'The recycler gives the driver a second code, then weighs and checks the load.' },
  { title: 'Payment', actor: 'Otter', desc: 'The factory and driver are paid. Any extra deposit goes back to the recycler.' },
];

export function HowItWorks() {
  const navigate = useNavigate();
  usePageTitle('How Otter works');

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <span className={styles.kicker}>ORDER FLOW</span>
        <h1 className={styles.h1}>From factory to recycler in 7 steps</h1>
      </section>

      <section className={styles.col}>
        {STEPS.map((s, idx) => (
          <div
            key={s.title}
            className={styles.card}
            style={{ borderLeft: '4px solid var(--color-blue)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <strong className="tabular">
                0{idx + 1}. {s.title}
              </strong>
              <StatusPill status="open" label={s.actor} />
            </div>
            <p>{s.desc}</p>
          </div>
        ))}
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Why two codes</h2>
        <p>
          The pickup code shows the right driver has reached the factory. The delivery code shows
          the load has reached the right recycler.
        </p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>Why two weights</h2>
        <p>
          The load is weighed at pickup and again at delivery. A small difference is normal. A
          large one holds the payment until our team decides.
        </p>
      </section>

      <div className={styles.col}>
        <AppButton onClick={() => navigate('/login')}>Get started</AppButton>
      </div>
    </div>
  );
}
