import { List, X } from '@phosphor-icons/react';
import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { company, hasContactInfo } from '../../../content/company';
import { useUser } from '../../../data/session';
import { type Lang, setLanguage } from '../../../l10n';
import { BrandMark } from '../components';
import { roleHome } from './guard';
import styles from './layout.module.css';

export function PublicLayout({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const user = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const headerLinks = [
    { to: '/sell-scrap', label: t('core.sellScrap') },
    { to: '/buy-scrap', label: t('core.buyScrap') },
    { to: '/how-it-works', label: t('core.howItWorks') },
    { to: '/careers', label: t('core.careers') },
    ...(hasContactInfo(company) ? [{ to: '/contact', label: t('core.contact') }] : []),
  ];

  const ctaTo = user ? roleHome(user.role) : '/login';
  const ctaLabel = user ? t('core.openAccount') : t('core.login');
  const currentLang = (i18n.language as Lang) || 'en';

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup}>
            <Link to="/" className={styles.brand} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <BrandMark size={26} />
              <span>Otter</span>
            </Link>
            <nav className={styles.pubNav} aria-label="Public navigation">
              {headerLinks.map((l) => (
                <Link key={l.to} to={l.to} className={styles.pubLink}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className={styles.headerRight}>
            <Link to={ctaTo} className={styles.headerLoginBtn}>
              {ctaLabel}
            </Link>
            <button
              type="button"
              className={styles.menuBtn}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={20} /> : <List size={20} />}
              <span>{menuOpen ? t('core.close') : t('core.menu')}</span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <nav className={styles.mobileMenu} aria-label="Mobile menu">
          {headerLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={styles.mobileMenuLink}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      ) : null}

      <main className={styles.pubMain}>{children}</main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerCols}>
            <div>
              <div className={styles.footerColTitle}>Use Otter</div>
              <ul className={styles.footerList}>
                <li>
                  <Link to="/sell-scrap" className={styles.footerLink}>
                    {t('core.sellScrap')}
                  </Link>
                </li>
                <li>
                  <Link to="/buy-scrap" className={styles.footerLink}>
                    {t('core.buyScrap')}
                  </Link>
                </li>
                <li>
                  <Link to="/drive-with-us" className={styles.footerLink}>
                    {t('core.driveWithUs')}
                  </Link>
                </li>
                <li>
                  <Link to="/login" className={styles.footerLink}>
                    {t('core.login')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className={styles.footerColTitle}>Learn</div>
              <ul className={styles.footerList}>
                <li>
                  <Link to="/how-it-works" className={styles.footerLink}>
                    {t('core.howItWorks')}
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className={styles.footerLink}>
                    {t('core.pricing')}
                  </Link>
                </li>
                <li>
                  <Link to="/scrap-types" className={styles.footerLink}>
                    {t('core.scrapTypes')}
                  </Link>
                </li>
                <li>
                  <Link to="/help" className={styles.footerLink}>
                    {t('core.help')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className={styles.footerColTitle}>Company</div>
              <ul className={styles.footerList}>
                <li>
                  <Link to="/about" className={styles.footerLink}>
                    {t('core.about')}
                  </Link>
                </li>
                <li>
                  <Link to="/careers" className={styles.footerLink}>
                    {t('core.careers')}
                  </Link>
                </li>
                {hasContactInfo(company) ? (
                  <li>
                    <Link to="/contact" className={styles.footerLink}>
                      {t('core.contact')}
                    </Link>
                  </li>
                ) : null}
              </ul>
            </div>

            <div>
              <div className={styles.footerColTitle}>Legal</div>
              <ul className={styles.footerList}>
                <li>
                  <Link to="/terms" className={styles.footerLink}>
                    {t('core.terms')}
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className={styles.footerLink}>
                    {t('core.privacy')}
                  </Link>
                </li>
                <li>
                  <Link to="/refund-policy" className={styles.footerLink}>
                    {t('core.refundPolicy')}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <span>Demo version. Payments are not real.</span>
            <div className={styles.langSwitch} role="group" aria-label="Language">
              {(
                [
                  ['en', 'English'],
                  ['hi', 'हिन्दी'],
                  ['gu', 'ગુજરાતી'],
                ] as const
              ).map(([code, name]) => (
                <button
                  key={code}
                  type="button"
                  className={`${styles.langBtn} ${currentLang === code ? styles.langBtnActive : ''}`}
                  onClick={() => setLanguage(code)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
