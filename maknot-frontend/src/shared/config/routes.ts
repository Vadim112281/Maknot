import {ROLE, type Role} from '@/shared/auth/roles';

export const APP_ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  SPECIALIST: '/specialist',
  CLIENT: '/client',
  INVITE: '/invite/:token',
} as const;

export const getHomePath = (role: Role) =>
  role === ROLE.CLIENT ? APP_ROUTES.CLIENT : APP_ROUTES.SPECIALIST;
