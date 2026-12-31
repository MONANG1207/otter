import type { Role, User } from '../../../data/models';
import type { Lang } from '../../../l10n';

const PUBLIC_EXACT = new Set([
  '/',
  '/sell-scrap',
  '/buy-scrap',
  '/drive-with-us',
  '/how-it-works',
  '/pricing',
  '/scrap-types',
  '/about',
  '/careers',
  '/contact',
  '/help',
  '/terms',
  '/privacy',
  '/refund-policy',
]);

export function roleHome(role: Role): string {
  return role === 'admin' ? '/admin/approvals' : `/${role}`;
}

export function isPublicPath(path: string): boolean {
  if (PUBLIC_EXACT.has(path)) return true;
  if (path.startsWith('/careers/') && path.length > '/careers/'.length) return true;
  return false;
}

function isKnownAppPath(path: string): boolean {
  return (
    path === '/profile' ||
    path === '/notifications' ||
    path === '/factory' ||
    path.startsWith('/factory/') ||
    path === '/recycler' ||
    path.startsWith('/recycler/') ||
    path === '/driver' ||
    path.startsWith('/driver/') ||
    path === '/admin' ||
    path.startsWith('/admin/')
  );
}

function isAuthPath(path: string): boolean {
  return (
    path === '/start' ||
    path === '/login' ||
    path === '/login/otp' ||
    path === '/role' ||
    path === '/signup/factory' ||
    path === '/signup/recycler' ||
    path === '/signup/driver' ||
    path === '/waiting'
  );
}

export function safeNext(raw: string | null): string {
  if (!raw) return '/';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

export function resolveRoute(
  path: string,
  user: User | null,
  language: Lang | null,
  hasVerifiedNewPhone = false,
): { go: string } | 'show' {
  if (isPublicPath(path)) return 'show';

  if (user) {
    if (user.status !== 'approved') {
      return path === '/waiting' ? 'show' : { go: '/waiting' };
    }
    if (isAuthPath(path)) {
      return { go: roleHome(user.role) };
    }
    if (path === '/profile' || path === '/notifications') {
      return 'show';
    }
    if (isKnownAppPath(path)) {
      const prefix = `/${user.role}`;
      if (path === prefix || path.startsWith(`${prefix}/`)) return 'show';
      return { go: roleHome(user.role) };
    }
    return { go: roleHome(user.role) };
  }

  // Logged out
  if (isAuthPath(path)) {
    if (!language && path !== '/start') {
      return { go: `/start?next=${encodeURIComponent(path)}` };
    }
    if (path === '/start' || path === '/login' || path === '/login/otp') {
      return 'show';
    }
    if (!hasVerifiedNewPhone) {
      return { go: '/login' };
    }
    return 'show';
  }

  if (isKnownAppPath(path)) {
    return { go: `/login?next=${encodeURIComponent(path)}` };
  }

  return { go: '/' };
}
