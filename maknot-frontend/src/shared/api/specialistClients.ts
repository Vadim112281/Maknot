import {queryOptions} from '@tanstack/react-query';

import {apiRequest} from '@/shared/api/httpClient';
import {HTTP_METHOD} from '@/shared/api/httpMethods';

export type Client = {id: string; fullName: string; phone: string | null; email: string | null;};
type ClientInput = Pick<Client, 'fullName' | 'phone'>;

const CLIENT_ENDPOINTS = {
  LIST: '/specialist/clients',
  BY_ID: (id: string) => `/specialist/clients/${id}`,
} as const;

const getClients = (signal?: AbortSignal) =>
  apiRequest<Client[]>(CLIENT_ENDPOINTS.LIST, {signal});

export const createClient = (input: ClientInput) =>
  apiRequest<Client>(CLIENT_ENDPOINTS.LIST, {method: HTTP_METHOD.POST, body: input});

export const updateClient = (id: string, input: ClientInput) =>
  apiRequest<Client>(CLIENT_ENDPOINTS.BY_ID(id), {method: HTTP_METHOD.PUT, body: input});

export const deleteClient = (id: string) =>
  apiRequest<void>(CLIENT_ENDPOINTS.BY_ID(id), {method: HTTP_METHOD.DELETE});

export const clientsQuery = queryOptions({queryKey: ['clients'], queryFn: ({signal}) => getClients(signal)});
