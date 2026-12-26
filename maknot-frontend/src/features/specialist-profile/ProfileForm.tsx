import {useState, type ChangeEvent, type SubmitEvent} from 'react'

import {updateProfile, type Profile} from '@/features/specialist-profile/api'
import {ApiError} from '@/shared/api/httpClient'
import {getSession} from '@/shared/auth/session'
import {Button} from '@/shared/ui/Button/Button'
import {TextField} from '@/shared/ui/TextField/TextField'

type ProfileFormProps = {initialProfile: Profile}

const getSaveErrorMessage = (error: unknown) =>
  error instanceof ApiError && error.status === 400
    ? 'Перевірте введені дані'
    : 'Щось пішло не так. Спробуйте ще раз'

export const ProfileForm = ({initialProfile}: ProfileFormProps) => {
  const [fullName, setFullName] = useState(initialProfile.fullName)
  const [description, setDescription] = useState(initialProfile.description ?? '')
  const [phone, setPhone] = useState(initialProfile.phone ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange =
    (setValue: (value: string) => void) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValue(event.target.value)
      setIsSaved(false)
    }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSaved(false)
    setIsSubmitting(true)

    try {
      const saved = await updateProfile({fullName, description, phone})
      setFullName(saved.fullName)
      setDescription(saved.description ?? '')
      setPhone(saved.phone ?? '')
      setIsSaved(true)
    } catch (error) {
      setError(getSaveErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <fieldset disabled={isSubmitting} className="contents">
        <TextField
          label="Ім'я та прізвище"
          name="fullName"
          value={fullName}
          onChange={handleChange(setFullName)}
          autoComplete="name"
          maxLength={100}
          pattern=".*\S.*"
          title="Ім'я не може складатися лише з пробілів"
          required
        />
        <label className="flex flex-col gap-1 text-sm">
          Опис
          <textarea
            className="rounded-lg border border-gray-300 px-3 py-3 text-base"
            name="description"
            value={description}
            onChange={handleChange(setDescription)}
            maxLength={1000}
            rows={5}
          />
        </label>
        <TextField
          label="Телефон (+380XXXXXXXXX)"
          name="phone"
          value={phone}
          onChange={handleChange(setPhone)}
          type="tel"
          autoComplete="tel"
          pattern="(\+380[0-9]{9})?"
          title="Формат: +380XXXXXXXXX"
        />
        <TextField label="Email" value={getSession()?.user.email ?? ''} readOnly />
      </fieldset>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {isSaved && <p role="status" className="text-sm text-green-700">Збережено</p>}
      <Button type="submit" disabled={isSubmitting}>Зберегти</Button>
    </form>
  )
}
