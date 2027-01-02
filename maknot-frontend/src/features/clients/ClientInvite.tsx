import {useMutation, useQueryClient} from '@tanstack/react-query';
import {useEffect, useState} from 'react';
import {generatePath} from 'react-router-dom';

import {getInviteErrorMessage} from '@/features/clients/clientErrors';
import {createInvite} from '@/features/clients/api';
import {ApiError} from '@/shared/api/httpClient';
import {clientsQuery} from '@/shared/api/specialistClients';
import {APP_ROUTES} from '@/shared/config/routes';
import {Avatar} from '@/shared/ui/Avatar/Avatar';
import {Button} from '@/shared/ui/Button/Button';
import {ChevronIcon} from '@/shared/ui/ChevronIcon/ChevronIcon';

const COPY_STATUS = {
  IDLE: 'idle',
  COPIED: 'copied',
  FAILED: 'failed',
} as const;

const COPIED_RESET_MS = 2000;

type CopyStatus = (typeof COPY_STATUS)[keyof typeof COPY_STATUS];

// The line stays dashed until there is a link to send.
const Bridge = ({fullName, isReady}: {fullName: string; isReady: boolean;}) => (
  <span aria-hidden="true" className="flex items-center gap-3">
    <Avatar fullName={fullName} className="size-11 text-sm" />
    <span className={`flex-1 border-t-2 ${isReady ? 'border-ink' : 'border-dashed border-white/40'}`} />
    <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/25">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
      </svg>
    </span>
  </span>
);

type ClientInviteProps = {clientId: string; fullName: string; hasAccount: boolean;};

export const ClientInvite = ({clientId, fullName, hasAccount}: ClientInviteProps) => {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>(COPY_STATUS.IDLE);
  const queryClient = useQueryClient();

  const {mutate, data, isPending, error} = useMutation({
    mutationFn: () => createInvite(clientId),
    onError: (error) => {
      // 404 and 409 mean the list is out of date: the client is gone or has registered.
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        queryClient.invalidateQueries({queryKey: clientsQuery.queryKey});
      }
    },
    // Fail at once when offline instead of waiting for the connection.
    networkMode: 'always',
  });

  const link = data && window.location.origin + generatePath(APP_ROUTES.INVITE, {token: data.token});

  useEffect(() => {
    if (copyStatus !== COPY_STATUS.COPIED) return;

    const timeout = setTimeout(() => setCopyStatus(COPY_STATUS.IDLE), COPIED_RESET_MS);
    return () => clearTimeout(timeout);
  }, [copyStatus]);

  const canShare = 'share' in navigator;

  const handleShare = async (url: string) => {
    try {
      await navigator.share({url});
    } catch (error) {
      // AbortError means the user closed the share sheet.
      if (!(error instanceof DOMException && error.name === 'AbortError')) await handleCopy(url);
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

  // After a 409 the refreshed client has an account: only the message stays.
  if (hasAccount && !error) return null;

  return (
    <div className="flex w-full flex-col gap-3">
      <p role="status" className="sr-only">{link && 'Посилання створено'}</p>
      {hasAccount ? null : link ? (
        <div className="glass flex flex-col gap-3 rounded-4xl p-4.5">
          <Bridge fullName={fullName} isReady />
          <div>
            <p className="font-semibold">Посилання готове</p>
            <p className="text-ink-muted">Клієнт ще не приєднався. Посилання діє 7 днів</p>
          </div>
          {/* select-all keeps manual copying possible when the clipboard is unavailable. */}
          <p className="truncate text-sm text-ink-muted select-all">{link}</p>
          {canShare && <Button type="button" onClick={() => handleShare(link)}>Надіслати</Button>}
          <Button
            type="button"
            onClick={() => handleCopy(link)}
            className="border border-white/25 bg-transparent! text-ink!"
          >
            {copyStatus === COPY_STATUS.COPIED ? '✓ Скопійовано' : 'Копіювати посилання'}
          </Button>
          <p role="status" className="sr-only">{copyStatus === COPY_STATUS.COPIED && 'Скопійовано'}</p>
          {copyStatus === COPY_STATUS.FAILED && (
            <p role="alert" className="text-sm text-danger-on-dark">Не вдалося скопіювати. Скопіюйте посилання вручну</p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => mutate()}
          disabled={isPending}
          className="glass flex flex-col gap-3 rounded-4xl p-4.5 text-left transition-transform duration-150 ease-out active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <Bridge fullName={fullName} isReady={false} />
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="block font-semibold">{isPending ? 'Створюємо посилання…' : 'Запросити до розкладу'}</span>
              <span className="block text-ink-muted">Клієнт бачитиме свої записи</span>
            </span>
            <ChevronIcon className="mx-0! shrink-0 rotate-180" />
          </span>
        </button>
      )}
      {error && <p role="alert" className="text-sm text-danger-on-dark">{getInviteErrorMessage(error)}</p>}
    </div>
  );
};
