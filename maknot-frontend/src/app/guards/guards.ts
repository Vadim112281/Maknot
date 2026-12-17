import {redirect} from 'react-router-dom'

import {ROLE} from '@/shared/auth/roles'
import {getSession} from '@/shared/auth/session'
import {APP_ROUTES, getHomePath} from '@/shared/config/routes'

// React Router calls these before opening a page.
// redirect(...) - send the user to another page. null - allow this page.
export const specialistOnly = () => {
  const session = getSession()

  if (!session) return redirect(APP_ROUTES.LOGIN)
  if (session.user.role !== ROLE.SPECIALIST) return redirect(getHomePath(session.user.role))

  return null
}

export const guestOnly = () => {
  const session = getSession()

  return session ? redirect(getHomePath(session.user.role)) : null
}
