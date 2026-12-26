import {APP_ROUTES} from '@/shared/config/routes';
import {AppLayout} from '@/shared/ui/AppLayout/AppLayout';

const navItems = [
  {to: `${APP_ROUTES.CLIENT}/schedule`, label: 'Розклад'},
  {to: `${APP_ROUTES.CLIENT}/profile`, label: 'Фахівець'},
];

export const ClientLayout = () => <AppLayout navItems={navItems} />;
