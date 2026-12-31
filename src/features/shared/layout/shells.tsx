import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useUser } from '../../../data/session';
import { getSavedLanguage } from '../../../l10n';
import { VERIFIED_NEW_PHONE_KEY } from '../../auth/Login';
import { AppLayout } from './AppLayout';
import { AuthLayout } from './AuthLayout';
import { PublicLayout } from './PublicLayout';
import { resolveRoute } from './guard';

export function RouteGuard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const user = useUser();
  const lang = getSavedLanguage();
  const hasVerified =
    typeof window !== 'undefined' && Boolean(sessionStorage.getItem(VERIFIED_NEW_PHONE_KEY));

  const res = resolveRoute(pathname, user, lang, hasVerified);
  if (res !== 'show') {
    return <Navigate to={res.go} replace />;
  }
  return <>{children}</>;
}

export function PublicShell() {
  return (
    <RouteGuard>
      <PublicLayout>
        <Outlet />
      </PublicLayout>
    </RouteGuard>
  );
}

export function AuthShell() {
  return (
    <RouteGuard>
      <AuthLayout>
        <Outlet />
      </AuthLayout>
    </RouteGuard>
  );
}

export function AppShell({ title }: { title: string }) {
  return (
    <RouteGuard>
      <AppLayout title={title}>
        <Outlet />
      </AppLayout>
    </RouteGuard>
  );
}

export function PlaceholderHome({ title }: { title: string }) {
  const user = useUser();
  return (
    <div>
      <h1>{title}</h1>
      <p>{user ? `${user.name} (${user.company})` : ''}</p>
    </div>
  );
}
