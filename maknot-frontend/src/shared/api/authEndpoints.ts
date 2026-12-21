export const AUTH_ENDPOINTS = {
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  REGISTER_BY_INVITE: (token: string) => `/invites/${encodeURIComponent(token)}/register`,
} as const;
