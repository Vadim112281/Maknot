import {useEffect, useState} from 'react'

import {LogoutButton} from '@/features/auth/LogoutButton'
import {getProfile, type Profile} from '@/features/specialist-profile/api'
import {ProfileForm} from '@/features/specialist-profile/ProfileForm'
import {Button} from '@/shared/ui/Button/Button'

export const SpecialistProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [hasError, setHasError] = useState(false)
  const [attempt, setAttempt] = useState(0)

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
    if (profile) return <ProfileForm initialProfile={profile} />

    if (hasError) {
      return (
        <>
          <p role="alert" className="text-sm text-red-600">Не вдалося завантажити профіль</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </>
      )
    }

    return <p role="status">Завантаження…</p>
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-xl font-semibold">Мій профіль</h1>
      {renderContent()}
      <LogoutButton />
    </div>
  )
}
