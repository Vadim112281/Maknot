import {useQuery, useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';

import {ClientForm} from '@/features/clients/ClientForm';
import {ClientList} from '@/features/clients/ClientList';
import {clientsQuery, type Client} from '@/shared/api/specialistClients';
import {RoundButton} from '@/shared/ui/RoundButton/RoundButton';

const NEW_CLIENT = 'new';

export const SpecialistClientsPage = () => {
  // The open card or the form for a new client. null shows the list.
  const [selectedClient, setSelectedClient] = useState<Client | typeof NEW_CLIENT | null>(null);

  const queryClient = useQueryClient();
  const {data: clients} = useQuery(clientsQuery);

  // The list is fresher than the selected copy. The copy covers a client not in the list (yet or anymore).
  const cardClient = selectedClient === NEW_CLIENT
    ? undefined
    : clients?.find(({id}) => id === selectedClient?.id) ?? selectedClient ?? undefined;

  const handleSaved = (savedClient: Client) => {
    // Otherwise the card shows the old data until the list reloads.
    queryClient.setQueryData(clientsQuery.queryKey, (cached) =>
      cached?.map((client) => (client.id === savedClient.id ? savedClient : client)));
    queryClient.invalidateQueries({queryKey: clientsQuery.queryKey});
    // Cached appointments carry the client's name.
    queryClient.removeQueries({queryKey: ['appointments']});
    setSelectedClient(savedClient);
  };

  const handleDeleted = () => {
    queryClient.invalidateQueries({queryKey: clientsQuery.queryKey});
    // The client's appointments are deleted with the client.
    queryClient.removeQueries({queryKey: ['appointments']});
    setSelectedClient(null);
  };

  return selectedClient ? (
    <ClientForm
      // Remounts the form when the new client's card replaces the empty one.
      key={selectedClient === NEW_CLIENT ? selectedClient : selectedClient.id}
      client={cardClient}
      onSaved={handleSaved}
      onDeleted={handleDeleted}
      onBack={() => setSelectedClient(null)}
    />
  ) : (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl leading-tight font-bold tracking-tight">Клієнти</h1>
        <RoundButton aria-label="Додати клієнта" onClick={() => setSelectedClient(NEW_CLIENT)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mx-auto size-5">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </RoundButton>
      </div>
      <ClientList onSelect={setSelectedClient} />
    </div>
  );
};
