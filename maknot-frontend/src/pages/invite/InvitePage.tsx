import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';

import {getInvite} from '@/features/invite/api';
import {InviteRegisterForm} from '@/pages/invite/InviteRegisterForm';
import {ApiError} from '@/shared/api/httpClient';
import {getSession} from '@/shared/auth/session';
import {getHomePath} from '@/shared/config/routes';
import {Button} from '@/shared/ui/Button/Button';

const INVITE_STATUS = {
  LOADING: 'loading',
  LOAD_ERROR: 'loadError',
  INVALID: 'invalid',
  READY: 'ready',
} as const;

const TITLE_CLASS = 'text-3xl leading-tight font-bold tracking-tight';

type InviteState =
  | {status: typeof INVITE_STATUS.LOADING | typeof INVITE_STATUS.LOAD_ERROR | typeof INVITE_STATUS.INVALID;}
  | {status: typeof INVITE_STATUS.READY; specialistName: string;};

export const InvitePage = () => {
  // Token from the invite link: /invite/:token.
  const {token = ''} = useParams();
  // Read once: registration saves a session while this page is still open.
  const [session] = useState(getSession);
  const [invite, setInvite] = useState<InviteState>({status: INVITE_STATUS.LOADING});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (session) return;

    const controller = new AbortController();

    // Checks the link before the client fills in the form and gets the specialist's name.
    // The invite is not used up here, only on registration.
    getInvite(token, controller.signal)
      .then(({specialistName}) => setInvite({status: INVITE_STATUS.READY, specialistName}))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        const isInvalid = error instanceof ApiError && error.status === 404;
        setInvite({status: isInvalid ? INVITE_STATUS.INVALID : INVITE_STATUS.LOAD_ERROR});
      });

    return () => controller.abort();
  }, [token, attempt]);

  const handleRetry = () => {
    setInvite({status: INVITE_STATUS.LOADING});
    setAttempt((current) => current + 1);
  };

  if (!session && invite.status === INVITE_STATUS.READY) {
    return (
      <InviteRegisterForm
        token={token}
        specialistName={invite.specialistName}
        onInvalidInvite={() => setInvite({status: INVITE_STATUS.INVALID})}
      />
    );
  }

  const renderContent = () => {
    if (session) {
      return (
        <>
          <h1 className={TITLE_CLASS}>У вас уже є акаунт</h1>
          <Link to={getHomePath(session.user.role)} className="py-2.5 text-ink-muted">
            Перейти до кабінету
          </Link>
        </>
      );
    }

    if (invite.status === INVITE_STATUS.INVALID) {
      return (
        <div role="alert" className="flex flex-col gap-3">
          <h1 className={TITLE_CLASS}>Посилання не працює</h1>
          <p className="text-ink-muted">Воно недійсне або прострочене. Попросіть у спеціаліста нове.</p>
        </div>
      );
    }

    if (invite.status === INVITE_STATUS.LOAD_ERROR) {
      return (
        <>
          <p role="alert">Не вдалося завантажити запрошення</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </>
      );
    }

    return <p role="status" className="text-ink-muted">Завантаження…</p>;
  };

  return (
    <div className="flex min-h-svh flex-col justify-center bg-linear-to-b from-page via-page-middle via-55% to-page-end px-4 py-7 font-auth text-ink">
      <div className="glass mx-auto flex w-full max-w-sm flex-col gap-3 rounded-4xl px-5.5 py-7 text-center">
        {renderContent()}
      </div>
    </div>
  );
};
