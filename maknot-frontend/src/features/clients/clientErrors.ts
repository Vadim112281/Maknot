import {ApiError} from '@/shared/api/httpClient';

export const getSaveErrorMessage = (error: unknown) => {
  const status = error instanceof ApiError ? error.status : undefined;

  if (status === 400) return 'Перевірте введені дані';
  if (status === 404) return 'Клієнта не знайдено';

  return 'Щось пішло не так. Спробуйте ще раз';
};

export const getDeleteErrorMessage = (error: unknown) => {
  const status = error instanceof ApiError ? error.status : undefined;

  if (status === 404) return 'Клієнта вже видалено';
  if (status === 409) return 'Клієнт уже зареєструвався, видалити його не можна';

  return 'Не вдалося видалити клієнта. Спробуйте ще раз';
};

export const getInviteErrorMessage = (error: Error) => {
  const status = error instanceof ApiError ? error.status : undefined;

  if (status === 404) return 'Клієнта не знайдено';
  if (status === 409) return 'Клієнт уже зареєструвався, запрошення не потрібне';

  return 'Не вдалося створити запрошення. Спробуйте ще раз';
};
