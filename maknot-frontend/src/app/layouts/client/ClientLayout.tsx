import {ClientProfilePage} from '@/pages/client/ClientProfilePage';
import {ClientSchedulePage} from '@/pages/client/ClientSchedulePage';
import {APP_ROUTES} from '@/shared/config/routes';
import {AppLayout} from '@/shared/ui/AppLayout/AppLayout';
import {ProfileIcon, ScheduleIcon} from '@/shared/ui/AppLayout/icons';

const navItems = [
  {to: `${APP_ROUTES.CLIENT}/schedule`, label: 'Розклад', icon: <ScheduleIcon />, element: <ClientSchedulePage />},
  {to: `${APP_ROUTES.CLIENT}/profile`, label: 'Фахівець', icon: <ProfileIcon />, element: <ClientProfilePage />},
];

export const ClientLayout = () => <AppLayout navItems={navItems} />;
