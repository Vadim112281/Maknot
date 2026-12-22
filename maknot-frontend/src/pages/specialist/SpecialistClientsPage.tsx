import {ClientList} from '@/features/clients/ClientList';
import {InviteLink} from '@/features/invite/InviteLink';

export const SpecialistClientsPage = () => (
  <div className="flex flex-col items-start gap-4">
    <h1 className="text-xl font-semibold">Клієнти</h1>
    <InviteLink />
    <ClientList />
  </div>
);
