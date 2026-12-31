import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './auth.module.css';

type SignupRole = 'factory' | 'recycler' | 'driver';

const ROLES: readonly { role: SignupRole; title: string; sub: string }[] = [
  { role: 'factory', title: 'Factory', sub: 'I have scrap to sell' },
  { role: 'recycler', title: 'Recycler', sub: 'I buy scrap' },
  { role: 'driver', title: 'Driver', sub: 'I carry loads' },
];

export function Role() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  usePageTitle('How will you use Otter? | Otter');

  const initial = params.get('role');
  const validInitial: SignupRole =
    initial === 'factory' || initial === 'recycler' || initial === 'driver' ? initial : 'factory';
  const [selected, setSelected] = useState<SignupRole>(validInitial);

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>How will you use Otter?</h1>
      </div>
      <div className={styles.cardList}>
        {ROLES.map((r) => (
          <button
            key={r.role}
            type="button"
            className={`${styles.rowBtn} ${selected === r.role ? styles.rowBtnSelected : ''}`}
            onClick={() => setSelected(r.role)}
          >
            <span className={styles.rowTitle}>{r.title}</span>
            <span className={styles.rowSub}>{r.sub}</span>
          </button>
        ))}
      </div>
      <AppButton fullWidthOnDesktop onClick={() => navigate(`/signup/${selected}`)}>
        {t('core.next')}
      </AppButton>
    </div>
  );
}
