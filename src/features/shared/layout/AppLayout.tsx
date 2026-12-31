import {
  Bell,
  ChartBar,
  CheckSquare,
  ClipboardText,
  CurrencyInr,
  House,
  ListBullets,
  Package,
  Truck,
  UserCircle,
  WarningCircle,
} from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import type { Role } from '../../../data/models';
import { useUser } from '../../../data/session';
import { useDb } from '../../../data/store';
import { BrandMark } from '../components';
import { roleHome } from './guard';
import styles from './layout.module.css';

type NavItem = {
  to: string;
  label: string;
  icon: ReactNode;
  match: (path: string) => boolean;
};

function useRoleNav(role: Role): NavItem[] {
  const { t } = useTranslation();

  if (role === 'factory') {
    return [
      {
        to: '/factory',
        label: t('nav.home', { defaultValue: 'Home' }),
        icon: <House size={22} />,
        match: (p) => p === '/factory' || p.startsWith('/factory/sell') || p.startsWith('/factory/offers'),
      },
      {
        to: '/factory/orders',
        label: t('nav.orders', { defaultValue: 'Orders' }),
        icon: <Package size={22} />,
        match: (p) => p.startsWith('/factory/orders'),
      },
      {
        to: '/profile',
        label: t('nav.profile', { defaultValue: 'Profile' }),
        icon: <UserCircle size={22} />,
        match: (p) => p === '/profile',
      },
    ];
  }

  if (role === 'recycler') {
    return [
      {
        to: '/recycler',
        label: t('nav.home', { defaultValue: 'Home' }),
        icon: <House size={22} />,
        match: (p) => p === '/recycler' || p.startsWith('/recycler/listing'),
      },
      {
        to: '/recycler/orders',
        label: t('nav.orders', { defaultValue: 'Orders' }),
        icon: <Package size={22} />,
        match: (p) => p.startsWith('/recycler/orders'),
      },
      {
        to: '/profile',
        label: t('nav.profile', { defaultValue: 'Profile' }),
        icon: <UserCircle size={22} />,
        match: (p) => p === '/profile',
      },
    ];
  }

  if (role === 'driver') {
    return [
      {
        to: '/driver',
        label: t('nav.jobs', { defaultValue: 'Jobs' }),
        icon: <ListBullets size={22} />,
        match: (p) => p === '/driver' || p.startsWith('/driver/jobs'),
      },
      {
        to: '/driver/trip',
        label: t('nav.trip', { defaultValue: 'Trip' }),
        icon: <Truck size={22} />,
        match: (p) => p.startsWith('/driver/trip'),
      },
      {
        to: '/driver/earnings',
        label: t('nav.earnings', { defaultValue: 'Earnings' }),
        icon: <CurrencyInr size={22} />,
        match: (p) => p.startsWith('/driver/earnings'),
      },
    ];
  }

  return [
    {
      to: '/admin/approvals',
      label: t('nav.approvals', { defaultValue: 'Approvals' }),
      icon: <CheckSquare size={22} />,
      match: (p) => p.startsWith('/admin/approvals'),
    },
    {
      to: '/admin/listings',
      label: t('nav.listings', { defaultValue: 'Listings' }),
      icon: <ClipboardText size={22} />,
      match: (p) => p.startsWith('/admin/listings'),
    },
    {
      to: '/admin/disputes',
      label: t('nav.disputes', { defaultValue: 'Disputes' }),
      icon: <WarningCircle size={22} />,
      match: (p) => p.startsWith('/admin/disputes'),
    },
    {
      to: '/admin/summary',
      label: t('nav.summary', { defaultValue: 'Summary' }),
      icon: <ChartBar size={22} />,
      match: (p) => p.startsWith('/admin/summary'),
    },
  ];
}

export function AppLayout({ title, children }: { title: string; children: ReactNode }) {
  const user = useUser();
  const { pathname } = useLocation();
  const unreadCount = useDb((s) =>
    user ? s.notifications.filter((n) => n.userId === user.id && !n.read).length : 0,
  );
  const navItems = useRoleNav(user?.role ?? 'factory');
  const homePath = user ? roleHome(user.role) : '/';

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup}>
            <Link to={homePath} className={styles.brand} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <BrandMark size={26} />
              <span>Otter</span>
            </Link>
            <span className={styles.screenTitle}>{title}</span>
          </div>

          <nav className={styles.desktopNav} aria-label="Main navigation">
            {navItems.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`${styles.desktopNavLink} ${active ? styles.desktopNavLinkActive : ''}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className={styles.headerRight}>
            <Link to="/notifications" className={styles.iconLink} aria-label="Notifications">
              <Bell size={22} />
              {unreadCount > 0 ? <span className={styles.unreadDot} /> : null}
            </Link>
            {user ? (
              <Link to="/profile" className={styles.userChip}>
                {user.name}
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <nav className={styles.bottomNav} aria-label="Bottom navigation">
        {navItems.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`${styles.bottomNavLink} ${active ? styles.bottomNavLinkActive : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
