import {useMutation, useQueryClient} from '@tanstack/react-query';
import {useState, type SubmitEvent} from 'react';

import {getSaveErrorMessage, getDeleteErrorMessage} from '@/features/clients/clientErrors';
import {ClientInvite} from '@/features/clients/ClientInvite';
import {ApiError} from '@/shared/api/httpClient';
import {clientsQuery, createClient, deleteClient, updateClient, type Client} from '@/shared/api/specialistClients';
import {Button} from '@/shared/ui/Button/Button';
import {ChevronIcon} from '@/shared/ui/ChevronIcon/ChevronIcon';
import {RoundButton} from '@/shared/ui/RoundButton/RoundButton';
import {TextField} from '@/shared/ui/TextField/TextField';

type ClientFormProps = {
  /** Leave it out to create a new client. */
  client?: Client;
  onSaved: (savedClient: Client) => void;
  onDeleted: () => void;
  onBack: () => void;
};

export const ClientForm = ({client, onSaved, onDeleted, onBack}: ClientFormProps) => {
  const [fullName, setFullName] = useState(client?.fullName ?? '');
  const [phone, setPhone] = useState(client?.phone ?? '');

  const queryClient = useQueryClient();

  // 404 and 409 mean the list is out of date: the client is gone or has registered.
  const refreshIfStale = (error: Error) => {
    if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
      queryClient.invalidateQueries({queryKey: clientsQuery.queryKey});
    }
  };

  const {mutate, isPending: isSaving, error} = useMutation({
    mutationFn: () => {
      const input = {fullName, phone};
      return client ? updateClient(client.id, input) : createClient(input);
    },
    onSuccess: (savedClient) => {
      // The server trims the name.
      setFullName(savedClient.fullName);
      onSaved(savedClient);
    },
    onError: refreshIfStale,
    // Fail at once when offline instead of waiting for the connection.
    networkMode: 'always',
  });

  const remove = useMutation({
    mutationFn: deleteClient,
    onSuccess: onDeleted,
    onError: refreshIfStale,
    networkMode: 'always',
  });

  const isPending = isSaving || remove.isPending;

  const handleDelete = (id: string) => {
    if (window.confirm('Видалити клієнта? Усі записи цього клієнта теж буде видалено.')) remove.mutate(id);
  };

  const isSaved = !!client && fullName === client.fullName && phone === (client.phone ?? '');

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutate();
  };

  return (
    <form data-no-swipe onSubmit={handleSubmit} className="flex min-h-full w-full flex-col gap-5">
      <div className="flex items-center gap-3">
        <RoundButton aria-label="Назад" disabled={isPending} onClick={onBack}>
          <ChevronIcon />
        </RoundButton>
        <h1 className="text-3xl font-bold tracking-tight">{client ? 'Клієнт' : 'Новий клієнт'}</h1>
        {client && !client.email && (
          <RoundButton
            aria-label="Видалити клієнта"
            className="ml-auto text-danger-on-dark"
            disabled={isPending}
            onClick={() => handleDelete(client.id)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mx-auto size-5">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </svg>
          </RoundButton>
        )}
      </div>
      {remove.error && <p role="alert" className="text-sm text-danger-on-dark">{getDeleteErrorMessage(remove.error)}</p>}

      <div className="glass flex flex-col gap-3.5 rounded-4xl p-4.5">
        <fieldset disabled={isPending} className="contents">
          <TextField
            label="Ім'я та прізвище"
            placeholder="Олена Коваленко"
            name="fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            autoComplete="off"
            maxLength={100}
            pattern=".*\S.*"
            title="Ім'я не може складатися лише з пробілів"
            required
          />
          <TextField
            label="Телефон"
            placeholder="+380671234567"
            name="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            type="tel"
            autoComplete="off"
            pattern="(\+380[0-9]{9})?"
            title="Формат: +380XXXXXXXXX"
          />
        </fieldset>
        {error && <p role="alert" className="text-sm text-danger-on-dark">{getSaveErrorMessage(error)}</p>}
        <Button type="submit" disabled={isPending || isSaved}>{isSaved ? 'Збережено' : 'Зберегти'}</Button>
      </div>
      {client && <ClientInvite clientId={client.id} fullName={client.fullName} hasAccount={!!client.email} />}
    </form>
  );
};
