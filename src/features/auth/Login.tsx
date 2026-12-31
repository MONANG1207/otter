import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { otpResendSeconds } from '../../core/config';
import { isValidMobile } from '../../core/parse';
import { demoUserId } from '../../data/seed';
import { setUserId } from '../../data/session';
import { repo } from '../../data/store';
import { AppButton, AppTextField, useAction, usePageTitle } from '../shared/components';
import { roleHome, safeNext } from '../shared/layout/guard';
import styles from './auth.module.css';

export const PENDING_PHONE_KEY = 'otter.pendingPhone';
export const OTP_RESEND_KEY = 'otter.otpResendAt';
export const VERIFIED_NEW_PHONE_KEY = 'otter.verifiedNewPhone';

export function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { run, busy } = useAction();

  usePageTitle(`${t('core.login')} | Otter`);

  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const nextParam = params.get('next');
  const roleParam = params.get('role');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/\s+/g, '');
    if (!isValidMobile(clean)) {
      setError(t('auth.badMobile', { defaultValue: 'Enter a 10-digit mobile number.' }));
      return;
    }
    setError('');
    const res = await run(() => repo.requestLogin(clean));
    if (!res) return;

    sessionStorage.setItem(PENDING_PHONE_KEY, clean);
    sessionStorage.setItem(OTP_RESEND_KEY, String(Date.now() + otpResendSeconds * 1000));
    sessionStorage.removeItem(VERIFIED_NEW_PHONE_KEY);

    const qs = new URLSearchParams();
    if (nextParam) qs.set('next', nextParam);
    if (roleParam) qs.set('role', roleParam);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    navigate(`/login/otp${suffix}`);
  };

  const demoLogin = (role: 'factory' | 'recycler' | 'driver') => {
    const id = demoUserId[role];
    setUserId(id);
    const next = safeNext(nextParam);
    if (next !== '/' && next.startsWith(`/${role}`)) {
      navigate(next, { replace: true });
    } else {
      navigate(roleHome(role), { replace: true });
    }
  };

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>{t('auth.loginTitle', { defaultValue: 'Log in or sign up' })}</h1>
        <p className={styles.subtitle}>
          {t('auth.loginSub', { defaultValue: 'Enter your mobile number. We will send a code.' })}
        </p>
      </div>

      <form className={styles.stackSm} onSubmit={handleSubmit} noValidate>
        <AppTextField
          label={t('core.mobileNumber')}
          type="tel"
          prefix="+91"
          maxLength={10}
          placeholder="9876543210"
          value={phone}
          onChange={(v) => {
            setPhone(v);
            if (error) setError('');
          }}
          error={error}
          autoComplete="tel-national"
        />
        <AppButton type="submit" busy={busy} fullWidthOnDesktop>
          {t('core.sendOtp')}
        </AppButton>
        <p className={styles.caption}>
          By continuing you agree to the <Link to="/terms">{t('core.terms')}</Link> and{' '}
          <Link to="/privacy">{t('core.privacy')}</Link>.
        </p>
      </form>

      <hr className={styles.divider} />

      <div className={styles.stackSm}>
        <h2 style={{ fontSize: 'var(--text-section)', fontWeight: 600 }}>Demo accounts</h2>
        <p className={styles.caption}>For demo only. No code needed.</p>
        <div className={styles.cardList}>
          <button type="button" className={styles.rowBtn} onClick={() => demoLogin('factory')}>
            <span className={styles.rowTitle}>Factory: Rameshbhai Patel</span>
            <span className={styles.rowSub}>Patel Engineering Works</span>
          </button>
          <button type="button" className={styles.rowBtn} onClick={() => demoLogin('recycler')}>
            <span className={styles.rowTitle}>Recycler: Shakti Re-Rollers</span>
            <span className={styles.rowSub}>Naroda, Ahmedabad</span>
          </button>
          <button type="button" className={styles.rowBtn} onClick={() => demoLogin('driver')}>
            <span className={styles.rowTitle}>Driver: Imran Sheikh</span>
            <span className={styles.rowSub}>Tempo · GJ-01-XX-4521</span>
          </button>
        </div>
      </div>
    </div>
  );
}
