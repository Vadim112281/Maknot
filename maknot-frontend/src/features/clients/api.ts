import {apiRequest} from '@/shared/api/httpClient';
import {HTTP_METHOD} from '@/shared/api/httpMethods';

type CreatedInvite = {token: string; expiresAt: string;};

const CLIENT_INVITE_ENDPOINT = (clientId: string) => `/specialist/clients/${clientId}/invite`;

export const createInvite = (clientId: string) =>
  apiRequest<CreatedInvite>(CLIENT_INVITE_ENDPOINT(clientId), {method: HTTP_METHOD.POST});
