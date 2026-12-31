import { useEffect } from 'react';
import { useBlocker } from 'react-router';

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export function useLeaveGuard(active: boolean, message = 'Leave without saving?'): void {
  const blocker = useBlocker(active);

  useEffect(() => {
    if (blocker.state === 'blocked') {
      const ok = window.confirm(message);
      if (ok) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker, message]);

  useEffect(() => {
    if (!active) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [active]);
}
