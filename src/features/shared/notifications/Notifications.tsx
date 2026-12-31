import { useNavigate } from 'react-router';
import { useUser } from '../../../data/session';
import { repo, useDb } from '../../../data/store';
import { EmptyState, usePageTitle } from '../components';
import { roleHome } from '../layout/guard';
import styles from '../../factory/factory.module.css';

export function Notifications() {
  const user = useUser();
  const navigate = useNavigate();
  const list = useDb((s) => (user ? s.notifications.filter((n) => n.userId === user.id) : []));

  usePageTitle('Notifications | Otter');

  if (!user) return null;

  const fmt = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Notifications</h1>

      {list.length === 0 ? (
        <EmptyState
          text="No notifications yet."
          actionLabel="Back to Home"
          onAction={() => navigate(roleHome(user.role))}
        />
      ) : (
        <div className={styles.stackSm}>
          {list.map((n) => (
            <button
              key={n.id}
              type="button"
              className={styles.card}
              style={{ textAlign: 'left', width: '100%' }}
              onClick={() => {
                repo.markRead(user.id, n.id);
                navigate(n.path);
              }}
            >
              <div className={styles.rowBetween}>
                <strong>{n.key.replace('notif.', '')}</strong>
                {!n.read ? (
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-rust)',
                    }}
                    aria-label="Unread"
                  />
                ) : null}
              </div>
              <span className={styles.muted}>
                {Object.values(n.params).join(' · ')} · {fmt.format(n.at)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
