import {apiRequest} from '@/shared/api/httpClient';

export type Client = {id: string; fullName: string; phone: string | null; email: string;};

const CLIENT_ENDPOINTS = {
  LIST: '/specialist/clients',
} as const;

export const getClients = (signal?: AbortSignal) =>
  apiRequest<Client[]>(CLIENT_ENDPOINTS.LIST, {signal});
