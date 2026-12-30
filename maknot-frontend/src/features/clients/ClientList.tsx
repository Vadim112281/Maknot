import {useEffect, useState} from 'react';

import {getClients, type Client} from '@/shared/api/clients';
import {Avatar} from '@/shared/ui/Avatar/Avatar';
import {Button} from '@/shared/ui/Button/Button';

const LOAD_STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

type LoadStatus = (typeof LOAD_STATUS)[keyof typeof LOAD_STATUS];

export const ClientList = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [status, setStatus] = useState<LoadStatus>(LOAD_STATUS.LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getClients(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setClients(result);
        setStatus(LOAD_STATUS.SUCCESS);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus(LOAD_STATUS.ERROR);
      });

    return () => controller.abort();
  }, [attempt]);

  const handleRetry = () => {
    setStatus(LOAD_STATUS.LOADING);
    setAttempt((value) => value + 1);
  };

  if (status === LOAD_STATUS.LOADING) return <p role="status" className="text-ink-muted">Завантаження…</p>;

  if (status === LOAD_STATUS.ERROR) {
    return (
      <div className="flex flex-col gap-3">
        <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити клієнтів</p>
        <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
      </div>
    );
  }

  if (clients.length === 0) return <p className="text-ink-muted">Клієнтів ще немає. Натисніть «+» і надішліть клієнту посилання</p>;

  return (
    <ul className="glass w-full divide-y divide-white/12 rounded-3xl">
      {clients.map(({id, fullName, phone, email}) => (
        <li key={id} className="flex items-center gap-3.5 px-4 py-3.5">
          <Avatar fullName={fullName} className="size-11" />
          <div className="min-w-0 wrap-anywhere">
            <p className="font-semibold">{fullName}</p>
            {phone && <p className="text-sm text-ink-muted">{phone}</p>}
            <p className="text-sm text-ink-muted">{email}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};
