import {useEffect, useState} from 'react';
import {generatePath} from 'react-router-dom';

import {createInvite} from '@/features/invite/api';
import {APP_ROUTES} from '@/shared/config/routes';
import {Button} from '@/shared/ui/Button/Button';
import {RoundButton} from '@/shared/ui/RoundButton/RoundButton';

const COPY_STATUS = {
  IDLE: 'idle',
  COPIED: 'copied',
  FAILED: 'failed',
} as const;

const COPIED_RESET_MS = 2000;

type CopyStatus = (typeof COPY_STATUS)[keyof typeof COPY_STATUS];

export const InviteHeader = () => {
  const [link, setLink] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>(COPY_STATUS.IDLE);

  useEffect(() => {
    if (copyStatus !== COPY_STATUS.COPIED) return;

    const timeout = setTimeout(() => setCopyStatus(COPY_STATUS.IDLE), COPIED_RESET_MS);
    return () => clearTimeout(timeout);
  }, [copyStatus]);

  const handleCreate = async () => {
    setHasError(false);
    setIsCreating(true);

    try {
      const {token} = await createInvite();
      setLink(window.location.origin + generatePath(APP_ROUTES.INVITE, {token}));
      setCopyStatus(COPY_STATUS.IDLE);
    } catch {
      setHasError(true);
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(COPY_STATUS.COPIED);
    } catch {
      setCopyStatus(COPY_STATUS.FAILED);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl leading-tight font-bold tracking-tight">Клієнти</h1>
        <RoundButton aria-label="Запросити клієнта" onClick={handleCreate} disabled={isCreating}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mx-auto size-5">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </RoundButton>
      </div>
      <p role="status" className="sr-only">{!isCreating && !hasError && link && 'Посилання створено'}</p>
      {link && (
        <div className="glass flex flex-col gap-2.5 rounded-3xl p-4">
          <p className="font-semibold">Для одного клієнта, діє 7 днів</p>
          {/* select-all keeps manual copying possible when the clipboard is unavailable. */}
          <p className="truncate text-sm text-ink-muted select-all">{link}</p>
          <Button
            type="button"
            onClick={() => handleCopy(link)}
            className="h-11! border border-white/25 bg-transparent! text-ink!"
          >
            {copyStatus === COPY_STATUS.COPIED ? '✓ Скопійовано' : 'Копіювати посилання'}
          </Button>
          <p role="status" className="sr-only">{copyStatus === COPY_STATUS.COPIED && 'Скопійовано'}</p>
          {copyStatus === COPY_STATUS.FAILED && (
            <p role="alert" className="text-sm text-danger-on-dark">Не вдалося скопіювати. Скопіюйте посилання вручну</p>
          )}
        </div>
      )}
      {hasError && (
        <p role="alert" className="text-sm text-danger-on-dark">Не вдалося створити запрошення. Спробуйте ще раз</p>
      )}
    </div>
  );
};
