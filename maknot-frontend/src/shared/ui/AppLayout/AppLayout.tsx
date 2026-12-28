import {NavLink, Outlet} from 'react-router-dom';

type NavItem = {
  to: string;
  label: string;
};

export const AppLayout = ({navItems}: {navItems: NavItem[];}) => {
  return (
    <div className="min-h-svh bg-linear-to-b from-page via-page-middle via-55% to-page-end font-auth text-ink">
      <div className="mx-auto flex min-h-svh max-w-3xl flex-col">
        <div className="flex-1 p-4 pt-7">
          <Outlet />
        </div>

        <nav className="glass sticky bottom-3 mx-4 mb-3 flex rounded-full p-1.5">
          {navItems.map(({to, label}) => (
            <NavLink
              key={to}
              to={to}
              className={({isActive}) => `flex-1 rounded-full py-3 text-center text-sm ${isActive ? 'bg-white/14 font-semibold' : 'text-ink-muted'}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};
