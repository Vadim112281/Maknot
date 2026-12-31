import {AUTH_ENDPOINTS} from '@/shared/api/authEndpoints'
import {HTTP_METHOD, type HttpMethod} from '@/shared/api/httpMethods'
import {endSession, getSession, setSession, type Session} from '@/shared/auth/session'

const API_PREFIX = '/api/v1'

type ProblemDetails = {
  title?: string
  detail?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly detail?: string

  constructor(status: number, problem: ProblemDetails) {
    super(problem.title ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.detail = problem.detail
  }
}

type RequestOptions = {
  method?: HttpMethod
  body?: unknown
  signal?: AbortSignal
  /** false: no Bearer token and no refresh on 401. */
  auth?: boolean
}

let sessionQueue: Promise<unknown> = Promise.resolve()

// Browsers have no navigator.locks over plain http (a phone opening the dev server by IP):
// tasks then run one by one within this tab only.
export const withSessionLock = <T>(task: () => Promise<T>): Promise<T> => {
  if (navigator.locks) return navigator.locks.request('maknot.session', task)

  const result = sessionQueue.then(task)
  // A failed task must not block the next ones.
  sessionQueue = result.catch(() => {})
  return result
}

// A used refresh token is rejected, so only one tab may refresh at a time.
const refreshSession = (rejectedToken: string) =>
  withSessionLock(async () => {
    const session = getSession();
    // Already refreshed or logged out.
    if (session?.accessToken !== rejectedToken) return

    try {
      setSession(
        await apiRequest<Session>(AUTH_ENDPOINTS.REFRESH, {
          method: HTTP_METHOD.POST,
          body: {refreshToken: session.refreshToken},
          auth: false,
        }),
      )
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error
      endSession()
    }
  })

export const apiRequest = async <T>(
  path: string,
  options: RequestOptions = {},
  canRetry = true,
): Promise<T> => {
  const {method = HTTP_METHOD.GET, body, signal, auth = true} = options
  const token = auth ? getSession()?.accessToken : undefined
  const headers = new Headers()

  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_PREFIX}${path}`, {
    method,
    signal,
    headers,
    body: JSON.stringify(body),
  })

  if (response.status === 401 && token && canRetry) {
    await refreshSession(token)
    return apiRequest<T>(path, options, false)
  }

  if (!response.ok) {
    // Errors from a proxy or gateway may have no JSON body.
    const problem: ProblemDetails | null = await response.json().catch(() => null)
    throw new ApiError(response.status, problem ?? {})
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
