import {ApiError} from '@/shared/api/httpClient'

export const getAuthErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Невірний email або пароль'
    if (error.status === 409) return 'Цей email вже зареєстрований'
  }

  return 'Щось пішло не так. Спробуйте ще раз'
}
