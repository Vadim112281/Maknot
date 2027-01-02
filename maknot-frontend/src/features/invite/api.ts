import {apiRequest} from '@/shared/api/httpClient';

type Invite = {specialistName: string;};

const INVITE_ENDPOINTS = {
  BY_TOKEN: (token: string) => `/invites/${encodeURIComponent(token)}`,
} as const;

export const getInvite = (token: string, signal?: AbortSignal) =>
  apiRequest<Invite>(INVITE_ENDPOINTS.BY_TOKEN(token), {signal, auth: false});
