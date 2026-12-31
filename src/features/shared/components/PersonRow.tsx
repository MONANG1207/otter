import { Phone } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { snack } from './snackState';
import { StatusPill } from './StatusPill';
import styles from './components.module.css';

export type PersonRowProps = {
  name: string;
  detail: string;
  phone?: string;
  verified?: boolean;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function PersonRow({ name, detail, phone, verified }: PersonRowProps) {
  const { t } = useTranslation();
  const isCoarse =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  const copyPhone = async () => {
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
      snack(t('common.copied', { defaultValue: 'Number copied' }));
    } catch {
      snack(phone);
    }
  };

  return (
    <div className={styles.personRow}>
      <div className={styles.avatar} aria-hidden="true">
        {getInitials(name)}
      </div>
      <div className={styles.personInfo}>
        <div className={styles.personName}>
          <span>{name}</span>
          {verified ? <StatusPill status="verified" label={t('core.verified')} /> : null}
        </div>
        <div className={styles.personDetail}>{detail}</div>
      </div>
      {phone ? (
        isCoarse ? (
          <a className={styles.callBtn} href={`tel:${phone}`}>
            <Phone size={18} />
            <span>{t('common.call', { defaultValue: 'Call' })}</span>
          </a>
        ) : (
          <button type="button" className={styles.callBtn} onClick={copyPhone}>
            <Phone size={18} />
            <span>{t('common.copyNumber', { defaultValue: 'Copy number' })}</span>
          </button>
        )
      ) : null}
    </div>
  );
}
