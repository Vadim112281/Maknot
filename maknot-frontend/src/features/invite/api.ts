import {apiRequest} from '@/shared/api/httpClient';
import {HTTP_METHOD} from '@/shared/api/httpMethods';

type CreatedInvite = {token: string; expiresAt: string;};
type Invite = {specialistName: string;};

const INVITE_ENDPOINTS = {
  CREATE: '/specialist/invites',
  BY_TOKEN: (token: string) => `/invites/${encodeURIComponent(token)}`,
} as const;

export const createInvite = () =>
  apiRequest<CreatedInvite>(INVITE_ENDPOINTS.CREATE, {method: HTTP_METHOD.POST});

export const getInvite = (token: string, signal?: AbortSignal) =>
  apiRequest<Invite>(INVITE_ENDPOINTS.BY_TOKEN(token), {signal, auth: false});
