import {apiRequest, withSessionLock} from '@/shared/api/httpClient'
import {HTTP_METHOD} from '@/shared/api/httpMethods'
import {getSession, setSession} from '@/shared/auth/session'

export type Profile = {
  fullName: string
  description: string | null
  phone: string | null
}

const PROFILE_ENDPOINT = '/specialist/profile'

export const getProfile = (signal?: AbortSignal) =>
  apiRequest<Profile>(PROFILE_ENDPOINT, {signal})

export const updateProfile = async (profile: Profile) => {
  const updated = await apiRequest<Profile>(PROFILE_ENDPOINT, {
    method: HTTP_METHOD.PUT,
    body: profile,
  })

  // Under the lock so it cannot overwrite tokens refreshed in another tab.
  await withSessionLock(async () => {
    const session = getSession()
    if (session) setSession({...session, user: {...session.user, fullName: updated.fullName}})
  })

  return updated
}
