import { Link, useNavigate } from 'react-router';
import { company, hasContactInfo } from '../../content/company';
import { FAQ_ITEMS } from '../../content/faq';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function Help() {
  const navigate = useNavigate();
  usePageTitle('Help | Otter');

  const showContact = hasContactInfo(company);
  const groups = ['Starting', 'Pickup and weight', 'Money and problems'] as const;

  return (
    <div className={styles.page}>
      <div className={styles.col}>
        <h1 className={styles.h1}>Help and FAQ</h1>
      </div>

      {groups.map((g) => (
        <section key={g} className={styles.col}>
          <h2 className={styles.h2}>{g}</h2>
          {FAQ_ITEMS.filter((i) => i.group === g).map((item) => (
            <details key={item.q} className={styles.faqItem}>
              <summary className={styles.faqSummary}>{item.q}</summary>
              <p className={styles.faqBody}>{item.a}</p>
            </details>
          ))}
        </section>
      ))}

      {showContact ? (
        <div className={styles.col}>
          <AppButton onClick={() => navigate('/contact')}>Contact us</AppButton>
        </div>
      ) : (
        <div className={styles.col}>
          <Link to="/how-it-works">See how Otter works</Link>
        </div>
      )}
    </div>
  );
}
