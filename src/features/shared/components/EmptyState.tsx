import { AppButton } from './AppButton';
import styles from './components.module.css';

export type EmptyStateProps = {
  text: string;
  actionLabel: string;
  onAction: () => void;
};

export function EmptyState({ text, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <p>{text}</p>
      <AppButton variant="secondary" onClick={onAction}>
        {actionLabel}
      </AppButton>
    </div>
  );
}
