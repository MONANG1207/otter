import { useEffect, useState } from 'react';
import { snackListeners } from './snackState';
import styles from './components.module.css';

export function SnackHost() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const onMsg = (msg: string) => {
      setMessage(msg);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(null), 3500);
    };
    snackListeners.add(onMsg);
    return () => {
      snackListeners.delete(onMsg);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!message) return null;

  return (
    <div className={styles.snack} role="status" aria-live="polite">
      {message}
    </div>
  );
}
