import { createBrowserRouter, Navigate } from 'react-router-dom'

import { ClientLayout } from '@/app/layouts/client/ClientLayout'
import { SpecialistLayout } from '@/app/layouts/specialist/SpecialistLayout'
import { ErrorPage } from '@/pages/ErrorPage'
import { ClientProfilePage } from '@/pages/client/ClientProfilePage'
import { ClientSchedulePage } from '@/pages/client/ClientSchedulePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SpecialistClientsPage } from '@/pages/specialist/SpecialistClientsPage'
import { SpecialistProfilePage } from '@/pages/specialist/SpecialistProfilePage'
import { SpecialistSchedulePage } from '@/pages/specialist/SpecialistSchedulePage'

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Navigate to="/specialist/schedule" replace /> },
      {
        path: '/specialist',
        element: <SpecialistLayout />,
        children: [
          { index: true, element: <Navigate to="schedule" replace /> },
          { path: 'schedule', element: <SpecialistSchedulePage /> },
          { path: 'clients', element: <SpecialistClientsPage /> },
          { path: 'profile', element: <SpecialistProfilePage /> },
        ],
      },
      {
        path: '/client',
        element: <ClientLayout />,
        children: [
          { index: true, element: <Navigate to="schedule" replace /> },
          { path: 'schedule', element: <ClientSchedulePage /> },
          { path: 'profile', element: <ClientProfilePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
