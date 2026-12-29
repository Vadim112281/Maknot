import {useEffect, useState} from 'react'

import {AccountButton} from '@/features/auth/AccountButton'
import {getProfile, type Profile} from '@/features/specialist-profile/api'
import {ProfileForm} from '@/features/specialist-profile/ProfileForm'
import {SpecialistCard} from '@/features/specialist-profile/SpecialistCard'
import {Button} from '@/shared/ui/Button/Button'

export const SpecialistProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [hasError, setHasError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getProfile(controller.signal)
      .then(setProfile)
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true)
      })

    return () => controller.abort()
  }, [attempt])

  const handleRetry = () => {
    setHasError(false)
    setAttempt((current) => current + 1)
  }

  const renderContent = () => {
    if (profile) {
      return (
        <div className="glass rounded-4xl p-5.5">
          {isEditing ? (
            <ProfileForm
              initialProfile={profile}
              onSaved={(saved) => {
                setProfile(saved)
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

    if (hasError) {
      return (
        <>
          <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити профіль</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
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
