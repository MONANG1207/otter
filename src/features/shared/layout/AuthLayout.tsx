import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BrandMark } from '../components';
import styles from './layout.module.css';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <BrandMark size={26} />
            <span>Otter</span>
          </Link>
        </div>
      </header>
      <main className={styles.authMain}>{children}</main>
    </div>
  );
}
