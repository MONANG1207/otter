import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { useUser } from '../../data/session';
import { AppButton, usePageTitle } from '../shared/components';
import { roleHome } from '../shared/layout/guard';

export function Home() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();

  usePageTitle('Otter: sell steel scrap directly to recyclers');

  const ctaPath = user ? roleHome(user.role) : '/login';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)', maxWidth: 'var(--max-tablet)' }}>
      <h1 style={{ fontSize: 'var(--text-display)', fontWeight: 600, lineHeight: 1.2 }}>
        Factory se recycler, seedha.
      </h1>
      <p>
        Sell your factory's steel scrap directly to recyclers. Compare prices, get it picked up,
        and see the weight at both ends.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)', alignItems: 'center' }}>
        <AppButton onClick={() => navigate(ctaPath)}>{t('core.getStarted')}</AppButton>
        <Link to="/how-it-works" style={{ fontWeight: 600 }}>
          See how it works
        </Link>
      </div>
    </div>
  );
}
