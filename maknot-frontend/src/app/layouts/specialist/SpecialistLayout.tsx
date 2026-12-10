import { AppLayout } from '@/shared/ui/AppLayout'

const navItems = [
  { to: '/specialist/schedule', label: 'Розклад' },
  { to: '/specialist/clients', label: 'Клієнти' },
  { to: '/specialist/profile', label: 'Профіль' },
]

export function SpecialistLayout() {
  return <AppLayout navItems={navItems} />
}
