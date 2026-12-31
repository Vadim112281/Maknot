import {useQueryClient} from '@tanstack/react-query';
import {useEffect, type ReactNode} from 'react';
import {NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom';

import {useSwipeTabs} from '@/shared/ui/AppLayout/useSwipeTabs';

type NavItem = {
  to: string;
  label: string;
  icon: ReactNode;
  element: ReactNode;
};

export const AppLayout = ({navItems}: {navItems: NavItem[];}) => {
  const {pathname} = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Number of the tab matching the URL (-1 if none, then the first tab is used).
  const tabIndex = navItems.findIndex(({to}) => pathname.startsWith(to));
  const activeIndex = tabIndex === -1 ? 0 : tabIndex;

  const {pagerRef, activeTabHighlightRef, handleScroll, stopSliding} = useSwipeTabs(activeIndex, (index) => {
    navigate(navItems[index].to, {replace: true});
  });

  // Cached data stays on screen while it refreshes.
  useEffect(() => {
    void queryClient.invalidateQueries();
  }, [activeIndex, queryClient]);

  return (
    <div className="fixed inset-0 bg-linear-to-b from-page via-page-middle via-55% to-page-end font-auth text-ink">
      <div className="mx-auto flex h-full max-w-3xl flex-col safe-top-sides">
        {/* Renders only the redirect of the index route: the tabs below are not routes' elements. */}
        <Outlet />

        <div
          ref={pagerRef}
          onScroll={handleScroll}
          onPointerDown={stopSliding}
          onWheel={stopSliding}
          className="flex min-h-0 flex-1 swipe-lock snap-x snap-mandatory no-scrollbar overflow-x-auto overflow-y-hidden overscroll-x-contain motion-safe:scroll-smooth"
        >
          {navItems.map(({to, element}, index) => (
            <div key={to} inert={index !== activeIndex} className="relative w-full shrink-0 snap-start snap-always overflow-y-auto p-4 pt-7">
              {element}
            </div>
          ))}
        </div>

        <nav className="glass mx-4 mb-safe rounded-full p-1.5">
          <div className="relative flex">
            <span
              ref={activeTabHighlightRef}
              aria-hidden="true"
              className="absolute inset-y-0 left-0 rounded-full bg-white/14"
              style={{width: `${100 / navItems.length}%`}}
            />
            {navItems.map(({to, label, icon}) => (
              <NavLink
                key={to}
                to={to}
                replace
                className={({isActive}) => `relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-xs focus-visible:outline-2 focus-visible:outline-white ${isActive ? 'font-semibold' : 'text-ink-muted'}`}
              >
                {icon}
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};
