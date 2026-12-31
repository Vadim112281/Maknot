import {useState, type ChangeEvent, type SubmitEvent} from 'react'

import {updateProfile, type Profile} from '@/features/specialist-profile/api'
import {ApiError} from '@/shared/api/httpClient'
import {Button} from '@/shared/ui/Button/Button'
import {TextField} from '@/shared/ui/TextField/TextField'

type ProfileFormProps = {
  initialProfile: Profile
  onSaved: (profile: Profile) => void
  onCancel: () => void
}

const getSaveErrorMessage = (error: unknown) =>
  error instanceof ApiError && error.status === 400
    ? 'Перевірте введені дані'
    : 'Щось пішло не так. Спробуйте ще раз'

export const ProfileForm = ({initialProfile, onSaved, onCancel}: ProfileFormProps) => {
  const [fullName, setFullName] = useState(initialProfile.fullName)
  const [description, setDescription] = useState(initialProfile.description ?? '')
  const [phone, setPhone] = useState(initialProfile.phone ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange =
    (setValue: (value: string) => void) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValue(event.target.value)
    }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      onSaved(await updateProfile({fullName, description, phone}))
    } catch (error) {
      setError(getSaveErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form data-no-swipe onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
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
            className="rounded-lg border border-white/12 bg-white/7 px-3 py-3 text-base focus-visible:outline-2 focus-visible:outline-white"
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
      </fieldset>
      {error && <p role="alert" className="text-sm text-danger-on-dark">{error}</p>}
      <Button type="submit" disabled={isSubmitting}>Зберегти</Button>
      <Button type="button" onClick={onCancel} disabled={isSubmitting} className="bg-transparent! text-ink-muted!">
        Скасувати
      </Button>
    </form>
  )
}
