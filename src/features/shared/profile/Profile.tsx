import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import type { Role } from '../../../data/models';
import { demoUserId } from '../../../data/seed';
import { setUserId, useUser } from '../../../data/session';
import { repo } from '../../../data/store';
import { type Lang, setLanguage } from '../../../l10n';
import {
  AppButton,
  ChoiceChips,
  ConfirmSheet,
  StatusPill,
  snack,
  usePageTitle,
} from '../components';
import { roleHome } from '../layout/guard';

function maskAccount(acc?: string): string {
  if (!acc || acc.length < 4) return '—';
  return `•••• ${acc.slice(-4)}`;
}

export function Profile() {
  const { t, i18n } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);

  usePageTitle('Profile | Otter');

  if (!user) return null;

  const switchRole = (role: Role) => {
    setUserId(demoUserId[role]);
    navigate(roleHome(role), { replace: true });
  };

  const handleLang = (lang: Lang) => {
    setLanguage(lang);
    repo.setUserLanguage(user.id, lang);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)', maxWidth: 'var(--max-form)' }}>
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          border: 'var(--border-thin)',
          borderRadius: 'var(--radius)',
          padding: 'var(--space-16)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-8)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 'var(--text-title)', fontWeight: 600 }}>{user.name}</h1>
          <StatusPill status="verified" label={t('core.verified')} />
        </div>
        <p style={{ color: 'var(--color-slate)' }}>{user.company}</p>
        <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-slate)' }}>
          +91 {user.phone} · {user.area}
        </p>
        {user.bank ? (
          <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-slate)' }}>
            Bank: {maskAccount(user.bank.account)} ({user.bank.ifsc})
          </p>
        ) : null}
      </div>

      <ChoiceChips
        label="Language"
        options={[
          { value: 'en', label: 'English' },
          { value: 'hi', label: 'हिन्दी' },
          { value: 'gu', label: 'ગુજરાતી' },
        ]}
        value={(i18n.language as Lang) || 'en'}
        onChange={(v) => handleLang(v as Lang)}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
        <h2 style={{ fontSize: 'var(--text-section)', fontWeight: 600 }}>Switch role (demo)</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
          {(['factory', 'recycler', 'driver'] as const).map((r) => (
            <AppButton
              key={r}
              variant={user.role === r ? 'primary' : 'secondary'}
              onClick={() => switchRole(r)}
            >
              {r === 'factory' ? 'Factory' : r === 'recycler' ? 'Recycler' : 'Driver'}
            </AppButton>
          ))}
          <AppButton
            variant={user.role === 'admin' ? 'primary' : 'secondary'}
            onClick={() => switchRole('admin')}
          >
            Admin view
          </AppButton>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)' }}>
        <Link to="/help">Help and support</Link>
        <Link to="/terms">{t('core.terms')}</Link>
        <Link to="/privacy">{t('core.privacy')}</Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
        <AppButton variant="secondary" onClick={() => setConfirmReset(true)}>
          Reset demo data
        </AppButton>
        <AppButton
          variant="danger"
          onClick={() => {
            setUserId(null);
            navigate('/', { replace: true });
          }}
        >
          {t('core.logout')}
        </AppButton>
      </div>

      <ConfirmSheet
        open={confirmReset}
        title="Reset demo data?"
        body="This clears your changes and restores the starting demo orders."
        confirmLabel="Reset"
        danger
        onConfirm={() => {
          repo.resetDemo();
          setConfirmReset(false);
          snack('Demo data restored.');
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}
