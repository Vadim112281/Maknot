import { AppLayout } from '@/shared/ui/AppLayout'

const navItems = [
  { to: '/client/schedule', label: 'Розклад' },
  { to: '/client/profile', label: 'Фахівець' },
]

export function ClientLayout() {
  return <AppLayout navItems={navItems} />
}
