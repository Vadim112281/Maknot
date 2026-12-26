import {useEffect} from 'react'

import {getMe} from '@/features/auth/api'
import {APP_ROUTES} from '@/shared/config/routes'
import {AppLayout} from '@/shared/ui/AppLayout/AppLayout'

const navItems = [
  {to: `${APP_ROUTES.SPECIALIST}/schedule`, label: 'Розклад'},
  {to: `${APP_ROUTES.SPECIALIST}/clients`, label: 'Клієнти'},
  {to: `${APP_ROUTES.SPECIALIST}/profile`, label: 'Профіль'},
]

export function SpecialistLayout() {
  // Ask the server who we are. If the session is no longer valid,
  // the API client opens the login page.
  useEffect(() => {
    getMe().catch(() => {})
  }, [])

  return <AppLayout navItems={navItems} />
}
