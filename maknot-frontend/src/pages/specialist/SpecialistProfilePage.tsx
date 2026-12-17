import {LogoutButton} from '@/features/auth/LogoutButton'

export function SpecialistProfilePage() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-xl font-semibold">Мій профіль</h1>
      <LogoutButton />
    </div>
  )
}
