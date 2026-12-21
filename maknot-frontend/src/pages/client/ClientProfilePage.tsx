import {LogoutButton} from '@/features/auth/LogoutButton';

export const ClientProfilePage = () => (
  <div className="flex flex-col items-start gap-4">
    <h1 className="text-xl font-semibold">Профіль фахівця</h1>
    <LogoutButton />
  </div>
);
