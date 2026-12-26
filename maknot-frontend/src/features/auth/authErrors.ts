import {ApiError} from '@/shared/api/httpClient'

export const getAuthError = (error: unknown) => {
  const status = error instanceof ApiError ? error.status : undefined
  if (status === 401) return {message: 'Невірний email або пароль', fields: ['email', 'password']}
  if (status === 409) return {message: 'Цей email вже зареєстрований', fields: ['email']}

  return {message: 'Щось пішло не так. Спробуйте ще раз', fields: []}
}
