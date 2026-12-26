import {useState, type SubmitEvent} from 'react'
import {useNavigate} from 'react-router-dom'

import {register} from '@/features/auth/api'
import {getAuthError} from '@/features/auth/authErrors'
import {useFieldErrors} from '@/features/auth/useFieldErrors'
import {APP_ROUTES, getHomePath} from '@/shared/config/routes'
import {Input} from '@/shared/ui/Input/Input';
import {AuthLayout} from '@/pages/auth/AuthLayout/AuthLayout'

const PREVIEW_CARDS = [
  {time: '09:00', duration: '60 хв', title: 'Ваш розклад', name: 'Замість блокнота'},
  {time: '10:00', duration: '60 хв', title: 'Новий запис', name: 'Ваш перший клієнт', isCurrent: true},
  {time: '12:00', duration: '45 хв', title: 'Ваші клієнти', name: 'Бачать свій час'},
]

export const RegisterPage = () => {
  const navigate = useNavigate()
  const [error, setError] = useState<{message: string; fields: string[]} | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const {field, formProps, messages} = useFieldErrors(error?.fields, () => setError(null))

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError(null)
    setIsSubmitting(true)

    try {
      const user = await register({
        fullName: String(form.get('fullName')),
        email: String(form.get('email')),
        password: String(form.get('password')),
      })
      navigate(getHomePath(user.role), {replace: true})
    } catch (error) {
      setError(getAuthError(error))
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      previewCards={PREVIEW_CARDS}
      title="Реєстрація"
      subtitle="Замініть паперовий блокнот на розклад у телефоні."
      error={error?.message ?? null}
      messages={messages}
      formProps={formProps}
      buttonText="Зареєструватися"
      isSubmitting={isSubmitting}
      footerLinkTo={APP_ROUTES.LOGIN}
      footerLinkText="Вже є акаунт? Увійти"
      onSubmit={handleSubmit}
    >
      <Input
        aria-label="Ім'я та прізвище"
        placeholder="Ім'я та прізвище"
        {...field('fullName')}
        autoComplete="name"
        maxLength={100}
        pattern=".*\S.*"
        title="Ім'я не може складатися лише з пробілів"
        required
      />
      <Input
        aria-label="Email"
        placeholder="Email"
        {...field('email')}
        type="email"
        autoComplete="email"
        required
      />
      <Input
        aria-label="Пароль (мінімум 8 символів)"
        placeholder="Пароль (мінімум 8 символів)"
        {...field('password')}
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
    </AuthLayout>
  )
}
