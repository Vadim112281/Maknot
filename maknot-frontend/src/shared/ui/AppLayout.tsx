import { NavLink, Outlet } from 'react-router-dom'

type NavItem = {
  to: string
  label: string
}

export function AppLayout({ navItems }: { navItems: NavItem[] }) {
  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col">
      <header className="border-b border-gray-200 px-4 py-3 font-semibold">
        MAKNOT
      </header>
      <main className="flex-1 p-4">
        <Outlet />
      </main>
      <nav className="sticky bottom-0 flex border-t border-gray-200 bg-white">
        {navItems.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex-1 py-4 text-center text-sm ${isActive ? 'font-semibold text-violet-700' : 'text-gray-600'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
