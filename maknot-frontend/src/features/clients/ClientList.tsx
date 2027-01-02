import {useQuery} from '@tanstack/react-query';

import {clientsQuery, type Client} from '@/shared/api/specialistClients';
import {Avatar} from '@/shared/ui/Avatar/Avatar';
import {Button} from '@/shared/ui/Button/Button';

export const ClientList = ({onSelect}: {onSelect: (client: Client) => void}) => {
  const {data: clients, isPending, refetch} = useQuery(clientsQuery);

  if (isPending) return <p role="status" className="text-ink-muted">Завантаження…</p>;

  if (!clients) {
    return (
      <div className="flex flex-col gap-3">
        <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити клієнтів</p>
        <Button type="button" onClick={() => refetch()}>Спробувати ще раз</Button>
      </div>
    );
  }

  if (clients.length === 0) return <p className="text-ink-muted">Клієнтів ще немає. Натисніть «+», щоб додати</p>;

  return (
    <ul className="glass w-full divide-y divide-white/12 rounded-3xl">
      {clients.map((client) => (
        <li key={client.id}>
          <button
            type="button"
            onClick={() => onSelect(client)}
            className="flex w-full items-center gap-3.5 rounded-3xl px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
          >
            <Avatar fullName={client.fullName} className="size-11" />
            <span className="min-w-0 wrap-anywhere">
              <span className="block font-semibold">{client.fullName}</span>
              {client.phone && <span className="block text-sm text-ink-muted">{client.phone}</span>}
              {client.email && <span className="block text-sm text-ink-muted">{client.email}</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};
