import {useQuery} from '@tanstack/react-query';

import {clientsQuery} from '@/shared/api/clients';
import {Avatar} from '@/shared/ui/Avatar/Avatar';
import {Button} from '@/shared/ui/Button/Button';

export const ClientList = () => {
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
