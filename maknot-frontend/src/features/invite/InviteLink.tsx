import {useState} from 'react';
import {generatePath} from 'react-router-dom';

import {createInvite} from '@/features/invite/api';
import {APP_ROUTES} from '@/shared/config/routes';
import {Button} from '@/shared/ui/Button/Button';
import {TextField} from '@/shared/ui/TextField/TextField';

const COPY_STATUS = {
  IDLE: 'idle',
  COPIED: 'copied',
  FAILED: 'failed',
} as const;

type CopyStatus = (typeof COPY_STATUS)[keyof typeof COPY_STATUS];

export const InviteLink = () => {
  const [link, setLink] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>(COPY_STATUS.IDLE);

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
    <div className="flex w-full flex-col gap-4">
      <Button type="button" onClick={handleCreate} disabled={isCreating}>
        {isCreating ? 'Створення…' : 'Запросити клієнта'}
      </Button>
      {hasError && (
        <p role="alert" className="text-sm text-red-600">Не вдалося створити запрошення. Спробуйте ще раз</p>
      )}
      {link && (
        <>
          <TextField label="Посилання для клієнта (діє 7 днів)" value={link} readOnly />
          <Button type="button" onClick={() => handleCopy(link)}>Копіювати</Button>
          {copyStatus === COPY_STATUS.COPIED && <p role="status" className="text-sm text-green-700">Скопійовано</p>}
          {copyStatus === COPY_STATUS.FAILED && (
            <p role="alert" className="text-sm text-red-600">Не вдалося скопіювати. Скопіюйте посилання вручну</p>
          )}
        </>
      )}
    </div>
  );
};
