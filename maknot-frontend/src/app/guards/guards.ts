import {redirect} from 'react-router-dom';

import {ROLE, type Role} from '@/shared/auth/roles';
import {getSession} from '@/shared/auth/session';
import {APP_ROUTES, getHomePath} from '@/shared/config/routes';

// React Router calls these before opening a page.
// redirect(...) - send the user to another page. null - allow this page.
const roleOnly = (role: Role) => () => {
  const session = getSession();

  if (!session) return redirect(APP_ROUTES.LOGIN);
  if (session.user.role !== role) return redirect(getHomePath(session.user.role));

  return null;
};

export const specialistOnly = roleOnly(ROLE.SPECIALIST);

export const clientOnly = roleOnly(ROLE.CLIENT);

export const guestOnly = () => {
  const session = getSession();

  return session ? redirect(getHomePath(session.user.role)) : null;
};
