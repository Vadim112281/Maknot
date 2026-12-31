import {useEffect, useRef, useState} from 'react';

import {ChevronIcon} from '@/features/schedule/ChevronIcon';
import {getClients, type Client} from '@/shared/api/clients';
import {Button} from '@/shared/ui/Button/Button';
import {FieldGroup} from '@/shared/ui/FieldGroup/FieldGroup';

type ClientSelectProps = {
  value: string;
  onChange: (clientId: string) => void;
};

export const ClientSelect = ({value, onChange}: ClientSelectProps) => {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [isLoadFailed, setIsLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const isPointerUsed = useRef(false);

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
      <FieldGroup>
        {/* The select covers the row, so a tap on the text or the arrow opens it too. */}
        <label className="relative block">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-ink-muted">Клієнт</span>
          <select
            className="h-13.5 w-full appearance-none rounded-2xl bg-transparent pr-10 pl-24 text-right text-base [text-align-last:right] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
            value={value}
            onPointerDown={() => (isPointerUsed.current = true)}
            onKeyDown={() => (isPointerUsed.current = false)}
            onChange={(event) => {
              onChange(event.target.value);
              // A tapped choice is final, so drop the focus ring. Keyboard users keep their place.
              if (isPointerUsed.current) event.target.blur();
            }}
            required
          >
            <option value="">{clients || isLoadFailed ? 'Оберіть клієнта' : 'Завантаження…'}</option>
            {clients?.map(({id, fullName}) => (
              <option key={id} value={id}>{fullName}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
            <ChevronIcon className="-rotate-90" />
          </span>
        </label>
      </FieldGroup>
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
