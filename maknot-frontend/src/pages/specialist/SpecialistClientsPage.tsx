import {ClientList} from '@/features/clients/ClientList';
import {InviteHeader} from '@/features/invite/InviteHeader';

export const SpecialistClientsPage = () => (
  <div className="flex flex-col gap-4">
    <InviteHeader />
    <ClientList />
  </div>
);
