import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';
import { setUserId, useUser } from '../../data/session';
import { AppButton, StatusPill, usePageTitle } from '../shared/components';
import { roleHome } from '../shared/layout/guard';
import styles from './auth.module.css';

export function Waiting() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();

  usePageTitle('Waiting for approval | Otter');

  if (!user) return <Navigate to="/login" replace />;
  if (user.status === 'approved') return <Navigate to={roleHome(user.role)} replace />;

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>
          {user.status === 'rejected' ? 'Application not approved' : 'Waiting for approval'}
        </h1>
        <p className={styles.subtitle}>
          {user.status === 'rejected'
            ? user.rejectReason || 'Please check your details and contact support.'
            : 'Our team is checking your details. You can use Otter once approved.'}
        </p>
      </div>

      <div className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className={styles.rowTitle}>{user.company}</span>
          <StatusPill status={user.status} />
        </div>
        <span className={styles.rowSub}>
          {user.name} · +91 {user.phone}
        </span>
        <span className={styles.rowSub}>
          Role: {user.role} · Area: {user.area}
        </span>
      </div>

      <AppButton
        variant="secondary"
        fullWidthOnDesktop
        onClick={() => {
          setUserId(null);
          navigate('/', { replace: true });
        }}
      >
        {t('core.logout')}
      </AppButton>
    </div>
  );
}
