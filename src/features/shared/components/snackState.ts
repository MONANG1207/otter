import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RepoError } from '../../../data/localRepository';

type SnackListener = (msg: string) => void;
export const snackListeners = new Set<SnackListener>();

export function snack(message: string): void {
  for (const fn of snackListeners) fn(message);
}

export function useAction() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async <T,>(fn: () => T | Promise<T>): Promise<T | undefined> => {
      if (busy) return undefined;
      setBusy(true);
      try {
        return await fn();
      } catch (err) {
        if (err instanceof RepoError) {
          const msg =
            err.code === 'storageFull'
              ? t('errors.storageFull', {
                  defaultValue: 'Photo not added. Use a sample photo.',
                })
              : t(`errors.${err.code}`, { defaultValue: err.code });
          snack(msg);
        } else if (err instanceof Error) {
          snack(t(`errors.${err.message}`, { defaultValue: err.message }));
        }
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [busy, t],
  );

  return { run, busy };
}
