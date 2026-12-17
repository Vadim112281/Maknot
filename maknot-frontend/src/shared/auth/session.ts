import type {Role} from '@/shared/auth/roles'
import {APP_ROUTES} from '@/shared/config/routes'

export type User = {id: string; fullName: string; email: string; role: Role}
export type Session = {accessToken: string; refreshToken: string; user: User}

const STORAGE_KEY = 'maknot.session'

export const getSession = (): Session | null =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')

export const setSession = (session: Session) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))

export const endSession = () => {
  localStorage.removeItem(STORAGE_KEY)
  window.location.replace(APP_ROUTES.LOGIN)
}

// Runs when another browser tab changes localStorage.
// If the user logged out there, open the login page in this tab too.
window.addEventListener('storage', () => {
  if (!getSession()) window.location.replace(APP_ROUTES.LOGIN)
})
