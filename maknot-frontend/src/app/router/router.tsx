import {createBrowserRouter, Navigate} from 'react-router-dom';

import {clientOnly, guestOnly, specialistOnly} from '@/app/guards/guards';
import {ClientLayout} from '@/app/layouts/client/ClientLayout';
import {SpecialistLayout} from '@/app/layouts/specialist/SpecialistLayout';
import {ErrorPage} from '@/pages/ErrorPage';
import {LoginPage} from '@/pages/auth/LoginPage';
import {RegisterPage} from '@/pages/auth/RegisterPage';
import {ClientProfilePage} from '@/pages/client/ClientProfilePage';
import {ClientSchedulePage} from '@/pages/client/ClientSchedulePage';
import {InvitePage} from '@/pages/invite/InvitePage';
import {NotFoundPage} from '@/pages/NotFoundPage';
import {SpecialistClientsPage} from '@/pages/specialist/SpecialistClientsPage';
import {SpecialistProfilePage} from '@/pages/specialist/SpecialistProfilePage';
import {SpecialistSchedulePage} from '@/pages/specialist/SpecialistSchedulePage';
import {APP_ROUTES} from '@/shared/config/routes';

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {path: '/', element: <Navigate to={`${APP_ROUTES.SPECIALIST}/schedule`} replace />},
      {
        path: APP_ROUTES.SPECIALIST,
        loader: specialistOnly,
        element: <SpecialistLayout />,
        children: [
          {index: true, element: <Navigate to="schedule" replace />},
          {path: 'schedule', element: <SpecialistSchedulePage />},
          {path: 'clients', element: <SpecialistClientsPage />},
          {path: 'profile', element: <SpecialistProfilePage />},
        ],
      },
      {
        path: APP_ROUTES.CLIENT,
        loader: clientOnly,
        element: <ClientLayout />,
        children: [
          {index: true, element: <Navigate to="schedule" replace />},
          {path: 'schedule', element: <ClientSchedulePage />},
          {path: 'profile', element: <ClientProfilePage />},
        ],
      },
      {path: APP_ROUTES.LOGIN, loader: guestOnly, element: <LoginPage />},
      {path: APP_ROUTES.REGISTER, loader: guestOnly, element: <RegisterPage />},
      {path: APP_ROUTES.INVITE, element: <InvitePage />},
      {path: '*', element: <NotFoundPage />},
    ],
  },
]);
