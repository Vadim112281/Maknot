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
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, signal }: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    method,
    signal,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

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
