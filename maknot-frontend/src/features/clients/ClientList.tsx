import {useEffect, useState} from 'react';

import {getClients, type Client} from '@/shared/api/clients';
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

  if (status === LOAD_STATUS.LOADING) return <p role="status">Завантаження…</p>;

  if (status === LOAD_STATUS.ERROR) {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="text-sm text-red-600">Не вдалося завантажити клієнтів</p>
        <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
      </div>
    );
  }

  if (clients.length === 0) return <p>Клієнтів ще немає. Створіть інвайт і надішліть клієнту</p>;

  return (
    <ul className="flex w-full flex-col gap-3">
      {clients.map(({id, fullName, phone, email}) => (
        <li key={id} className="rounded-lg border border-gray-200 p-4">
          <p className="font-medium">{fullName}</p>
          {phone && <p className="text-sm text-gray-600">{phone}</p>}
          <p className="break-all text-sm text-gray-600">{email}</p>
        </li>
      ))}
    </ul>
  );
};
