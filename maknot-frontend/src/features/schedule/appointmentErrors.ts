import type {Appointment} from '@/features/schedule/api';
import {ApiError} from '@/shared/api/httpClient';

/** `appointment` is the one being changed or cancelled; leave it out when creating. */
export const getErrorMessage = (error: unknown, appointment?: Appointment) => {
  const status = error instanceof ApiError ? error.status : undefined;

  if (status === 409) {
    // The API answers 409 both for an overlap and for an appointment that has already started.
    return appointment && new Date(appointment.startsAt) < new Date()
      ? 'Минулий запис не можна змінити чи скасувати'
      : 'Цей час уже зайнятий';
  }
  if (status === 400) return 'Перевірте введені дані';
  if (status === 404) return 'Запис не знайдено';

  return 'Щось пішло не так. Спробуйте ще раз';
};
