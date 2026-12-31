import {useQuery, useQueryClient} from '@tanstack/react-query'
import {useState} from 'react'

import {AccountButton} from '@/features/auth/AccountButton'
import {getProfile} from '@/features/specialist-profile/api'
import {ProfileForm} from '@/features/specialist-profile/ProfileForm'
import {SpecialistCard} from '@/features/specialist-profile/SpecialistCard'
import {Button} from '@/shared/ui/Button/Button'

export const SpecialistProfilePage = () => {
  const queryClient = useQueryClient()
  const {data: profile, isPending, refetch} = useQuery({queryKey: ['profile'], queryFn: ({signal}) => getProfile(signal)})
  const [isEditing, setIsEditing] = useState(false)

  const renderContent = () => {
    if (profile) {
      return (
        <div className="glass rounded-4xl p-5.5">
          {isEditing ? (
            <ProfileForm
              initialProfile={profile}
              onSaved={(saved) => {
                queryClient.setQueryData(['profile'], saved)
                setIsEditing(false)
              }}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <SpecialistCard fullName={profile.fullName} subtitle={profile.phone}>
              {profile.description
                ? <p className="whitespace-pre-line wrap-anywhere">{profile.description}</p>
                : <p className="rounded-2xl border border-dashed border-white/35 px-4 py-3">Додайте опис: чим ви займаєтесь і де приймаєте</p>}
              {!profile.phone && <p className="rounded-2xl border border-dashed border-white/35 px-4 py-3">Додайте телефон для клієнтів</p>}
              <Button type="button" onClick={() => setIsEditing(true)}>Редагувати профіль</Button>
            </SpecialistCard>
          )}
        </div>
      )
    }

    if (!isPending) {
      return (
        <>
          <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити профіль</p>
          <Button type="button" onClick={() => refetch()}>Спробувати ще раз</Button>
        </>
      )
    }

    return <p role="status">Завантаження…</p>
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Мій профіль</h1>
        <AccountButton />
      </div>
      {renderContent()}
    </div>
  )
}
