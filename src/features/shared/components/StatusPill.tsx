import { useTranslation } from 'react-i18next';
import type { Status } from '../../../data/models';
import styles from './components.module.css';

export type StatusPillProps = {
  status: Status | 'verified' | 'pending' | 'approved' | 'rejected';
  label?: string;
};

export function StatusPill({ status, label }: StatusPillProps) {
  const { t } = useTranslation();

  const tone =
    status === 'settled' || status === 'verified' || status === 'approved'
      ? styles.pillGreen
      : status === 'disputed' ||
          status === 'cancelled' ||
          status === 'rejected' ||
          status === 'returning' ||
          status === 'returned'
        ? styles.pillRust
        : status === 'under_review' ||
            status === 'pending' ||
            status === 'offer_accepted' ||
            status === 'checking'
          ? styles.pillYellow
          : '';

  const text = label ?? t(`status.${status}`, { defaultValue: status.replace(/_/g, ' ') });

  return (
    <span className={`${styles.pill} ${tone}`}>
      <span className={styles.dot} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
