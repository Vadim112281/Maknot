import {useEffect} from 'react'

import {getMe} from '@/features/auth/api'
import {SpecialistClientsPage} from '@/pages/specialist/SpecialistClientsPage'
import {SpecialistProfilePage} from '@/pages/specialist/SpecialistProfilePage'
import {SpecialistSchedulePage} from '@/pages/specialist/SpecialistSchedulePage'
import {APP_ROUTES} from '@/shared/config/routes'
import {AppLayout} from '@/shared/ui/AppLayout/AppLayout'
import {ClientsIcon, ProfileIcon, ScheduleIcon} from '@/shared/ui/AppLayout/icons'

const navItems = [
  {to: `${APP_ROUTES.SPECIALIST}/schedule`, label: 'Розклад', icon: <ScheduleIcon />, element: <SpecialistSchedulePage />},
  {to: `${APP_ROUTES.SPECIALIST}/clients`, label: 'Клієнти', icon: <ClientsIcon />, element: <SpecialistClientsPage />},
  {to: `${APP_ROUTES.SPECIALIST}/profile`, label: 'Профіль', icon: <ProfileIcon />, element: <SpecialistProfilePage />},
]

export function SpecialistLayout() {
  // Ask the server who we are. If the session is no longer valid,
  // the API client opens the login page.
  useEffect(() => {
    getMe().catch(() => {})
  }, [])

  return <AppLayout navItems={navItems} />
}
