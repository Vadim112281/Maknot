import {useEffect, useState} from 'react';

import {getClients, type Client} from '@/shared/api/clients';
import {Button} from '@/shared/ui/Button/Button';

type ClientSelectProps = {
  value: string;
  onChange: (clientId: string) => void;
};

export const ClientSelect = ({value, onChange}: ClientSelectProps) => {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [isLoadFailed, setIsLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getClients(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setClients(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setIsLoadFailed(true);
      });

    return () => controller.abort();
  }, [attempt]);

  const handleRetry = () => {
    setIsLoadFailed(false);
    setAttempt((current) => current + 1);
  };

  return (
    <>
      <label className="flex flex-col gap-1 text-sm">
        Клієнт
        <select
          className="rounded-lg border border-white/12 bg-transparent px-3 py-3 text-base"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
        >
          <option value="">{clients || isLoadFailed ? 'Оберіть клієнта' : 'Завантаження…'}</option>
          {clients?.map(({id, fullName}) => (
            <option key={id} value={id}>{fullName}</option>
          ))}
        </select>
      </label>
      {clients?.length === 0 && <p className="text-sm">Клієнтів ще немає. Створіть інвайт на сторінці «Клієнти»</p>}
      {isLoadFailed && (
        <div className="flex flex-col gap-2">
          <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити клієнтів</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </div>
      )}
    </>
  );
};
