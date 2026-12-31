import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { otpResendSeconds } from '../../core/config';
import { setUserId } from '../../data/session';
import { repo, useDb, useNow } from '../../data/store';
import { AppButton, OtpBoxes, snack, useAction, usePageTitle } from '../shared/components';
import { roleHome, safeNext } from '../shared/layout/guard';
import { OTP_RESEND_KEY, PENDING_PHONE_KEY, VERIFIED_NEW_PHONE_KEY } from './Login';
import styles from './auth.module.css';

function maskPhone(phone: string): string {
  if (phone.length < 4) return phone;
  return `${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}`;
}

export function Otp() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { run, busy } = useAction();
  const now = useNow(1000);
  const users = useDb((s) => s.users);

  usePageTitle(`${t('core.verify')} | Otter`);

  const phone = typeof window !== 'undefined' ? sessionStorage.getItem(PENDING_PHONE_KEY) : null;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [resendAt, setResendAt] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    return Number(sessionStorage.getItem(OTP_RESEND_KEY) ?? '0');
  });

  useEffect(() => {
    if (code.length === 6) {
      // let user press Verify or Enter, no forced auto-submit
    }
  }, [code]);

  if (!phone) {
    return <Navigate to="/login" replace />;
  }

  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const mm = String(Math.floor(secondsLeft / 60));
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) {
      setError('Enter the 6-digit code.');
      setShakeKey((k) => k + 1);
      return;
    }

    const res = await run(() => repo.login(phone, code));
    if (!res) {
      setError('That code is not correct. Try again.');
      setShakeKey((k) => k + 1);
      return;
    }

    if (navigator.vibrate) navigator.vibrate(40);

    if (res.userId) {
      setUserId(res.userId);
      const user = users.find((u) => u.id === res.userId);
      const next = safeNext(params.get('next'));
      if (user && user.status !== 'approved') {
        navigate('/waiting', { replace: true });
      } else if (next !== '/' && user && next.startsWith(`/${user.role}`)) {
        navigate(next, { replace: true });
      } else if (user) {
        navigate(roleHome(user.role), { replace: true });
      } else {
        navigate('/', { replace: true });
      }
      return;
    }

    sessionStorage.setItem(VERIFIED_NEW_PHONE_KEY, phone);
    const roleParam = params.get('role');
    navigate(roleParam ? `/role?role=${encodeURIComponent(roleParam)}` : '/role', { replace: true });
  };

  const handleResend = () => {
    const nextDue = Date.now() + otpResendSeconds * 1000;
    sessionStorage.setItem(OTP_RESEND_KEY, String(nextDue));
    setResendAt(nextDue);
    snack('Demo: use 123456');
  };

  return (
    <div className={styles.stack}>
      <div className={styles.stackSm}>
        <h1 className={styles.title}>Enter code</h1>
        <p className={styles.subtitle}>Enter the code sent to +91 {maskPhone(phone)}</p>
        <p className={styles.caption}>Demo: use 123456</p>
      </div>

      <form className={styles.stackSm} onSubmit={handleVerify} noValidate>
        <OtpBoxes
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError('');
          }}
          error={error}
          shakeKey={shakeKey}
        />

        <AppButton type="submit" busy={busy} fullWidthOnDesktop>
          {t('core.verify')}
        </AppButton>

        <div className={styles.inlineLinks}>
          <button
            type="button"
            className={styles.textBtn}
            disabled={secondsLeft > 0}
            onClick={handleResend}
          >
            {secondsLeft > 0 ? `Resend code in ${mm}:${ss}` : 'Resend code'}
          </button>
          <Link to="/login" className={styles.textBtn}>
            Change number
          </Link>
        </div>
      </form>
    </div>
  );
}
