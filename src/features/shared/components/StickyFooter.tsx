import type { ReactNode } from 'react';
import styles from './components.module.css';

export function StickyFooter({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={styles.stickySpacer} aria-hidden="true" />
      <div className={styles.stickyFooter}>{children}</div>
    </>
  );
}
