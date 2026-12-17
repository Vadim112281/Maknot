import {useState, type SubmitEvent} from 'react'
import {Link, useNavigate} from 'react-router-dom'

import {register} from '@/features/auth/api'
import {getAuthErrorMessage} from '@/features/auth/authService'
import {APP_ROUTES, getHomePath} from '@/shared/config/routes'
import {Button} from '@/shared/ui/Button'
import {TextField} from '@/shared/ui/TextField'

export const RegisterPage = () => {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const user = await register({fullName, email, password})
      navigate(getHomePath(user.role), {replace: true})
    } catch (error) {
      setError(getAuthErrorMessage(error))
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center gap-4 p-4">
      <h1 className="text-xl font-semibold">Реєстрація</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          label="Ім'я та прізвище"
          name="fullName"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          autoComplete="name"
          maxLength={100}
          pattern=".*\S.*"
          title="Ім'я не може складатися лише з пробілів"
          required
        />
        <TextField
          label="Email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          autoComplete="email"
          required
        />
        <TextField
          label="Пароль (мінімум 8 символів)"
          name="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting}>
          Зареєструватися
        </Button>
      </form>
      <Link to={APP_ROUTES.LOGIN} className="text-center text-sm text-violet-700">
        Вже є акаунт? Увійти
      </Link>
    </main>
  )
}
