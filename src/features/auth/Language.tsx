import { useNavigate, useSearchParams } from 'react-router';
import { type Lang, setLanguage } from '../../l10n';
import { usePageTitle } from '../shared/components';
import { safeNext } from '../shared/layout/guard';
import styles from './auth.module.css';

const LANGUAGES: readonly { code: Lang; label: string; sub: string }[] = [
  { code: 'en', label: 'English', sub: 'English' },
  { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
  { code: 'gu', label: 'ગુજરાતી', sub: 'Gujarati' },
];

export function Language() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  usePageTitle('Choose your language | Otter');

  const pick = (lang: Lang) => {
    setLanguage(lang);
    const next = safeNext(params.get('next'));
    navigate(next === '/' ? '/login' : next, { replace: true });
  };

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>Choose your language</h1>
        <p className={styles.subtitle}>भाषा चुनें · તમારી ભાષા પસંદ કરો</p>
      </div>
      <div className={styles.cardList}>
        {LANGUAGES.map((l) => (
          <button key={l.code} type="button" className={styles.rowBtn} onClick={() => pick(l.code)}>
            <span className={styles.rowTitle}>{l.label}</span>
            <span className={styles.rowSub}>{l.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
