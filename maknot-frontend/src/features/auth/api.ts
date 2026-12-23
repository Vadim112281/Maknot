import {apiRequest, withSessionLock} from '@/shared/api/httpClient';
import {AUTH_ENDPOINTS} from '@/shared/api/authEndpoints';
import {HTTP_METHOD} from '@/shared/api/httpMethods';
import {endSession, getSession, setSession, type Session, type User} from '@/shared/auth/session';

type LoginRequest = {email: string; password: string;};
type RegisterRequest = LoginRequest & {fullName: string;};
type InviteRegisterRequest = RegisterRequest & {phone: string | null;};

const authenticate = async (path: string, body: LoginRequest) => {
  const session = await apiRequest<Session>(path, {method: HTTP_METHOD.POST, body, auth: false});
  setSession(session);

  return session.user;
};

export const register = (body: RegisterRequest) => authenticate(AUTH_ENDPOINTS.REGISTER, body);

export const registerByInvite = (token: string, body: InviteRegisterRequest) =>
  authenticate(AUTH_ENDPOINTS.REGISTER_BY_INVITE(token), body);

export const login = (body: LoginRequest) => authenticate(AUTH_ENDPOINTS.LOGIN, body);

export const logout = () =>
  withSessionLock(async () => {
    const session = getSession();
    if (!session) return;

    // The user is logged out locally even if the server cannot be reached.
    await apiRequest(AUTH_ENDPOINTS.LOGOUT, {
      method: HTTP_METHOD.POST,
      body: {refreshToken: session.refreshToken},
      auth: false,
    }).catch(() => {});

    endSession();
  });

export const getMe = (signal?: AbortSignal) => apiRequest<User>(AUTH_ENDPOINTS.ME, {signal});
