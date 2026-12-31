import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppButton } from './AppButton';
import styles from './components.module.css';

export type ConfirmSheetProps = {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  danger?: boolean;
  busy?: boolean;
};

export function ConfirmSheet({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
  danger = false,
  busy = false,
}: ConfirmSheetProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.sheet}>
        <h2 id="confirm-sheet-title" style={{ fontSize: 'var(--text-section)', fontWeight: 600 }}>
          {title}
        </h2>
        {body ? <p style={{ color: 'var(--color-slate)' }}>{body}</p> : null}
        <div className={styles.sheetActions}>
          <AppButton
            variant={danger ? 'danger' : 'primary'}
            busy={busy}
            fullWidthOnDesktop
            onClick={onConfirm}
          >
            {confirmLabel}
          </AppButton>
          <AppButton variant="secondary" fullWidthOnDesktop onClick={onClose}>
            {t('core.notNow')}
          </AppButton>
        </div>
      </div>
    </div>
  );
}
