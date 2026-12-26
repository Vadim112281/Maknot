import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';

import {InviteRegisterForm} from '@/features/auth/InviteRegisterForm';
import {getInvite} from '@/features/invite/api';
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

  const renderContent = () => {
    if (session) {
      return (
        <>
          <p>У вас уже є акаунт</p>
          <Link to={getHomePath(session.user.role)} className="text-violet-700">
            Перейти до кабінету
          </Link>
        </>
      );
    }

    if (invite.status === INVITE_STATUS.READY) {
      return (
        <>
          <p>Вас запрошує {invite.specialistName}</p>
          <InviteRegisterForm token={token} onInvalidInvite={() => setInvite({status: INVITE_STATUS.INVALID})} />
        </>
      );
    }

    if (invite.status === INVITE_STATUS.INVALID) {
      return <p role="alert">Посилання недійсне або прострочене. Попросіть у спеціаліста нове</p>;
    }

    if (invite.status === INVITE_STATUS.LOAD_ERROR) {
      return (
        <>
          <p role="alert" className="text-sm text-red-600">Не вдалося завантажити запрошення</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </>
      );
    }

    return <p role="status">Завантаження…</p>;
  };

  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center gap-4 p-4">
      <h1 className="text-xl font-semibold">Запрошення</h1>
      {renderContent()}
    </main>
  );
};
