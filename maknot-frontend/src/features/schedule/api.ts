import {apiRequest} from '@/shared/api/httpClient';
import {HTTP_METHOD} from '@/shared/api/httpMethods';

export type Appointment = {
  id: string;
  clientId: string;
  clientName: string;
  startsAt: string;
  endsAt: string;
};

export type AppointmentInput = Pick<Appointment, 'clientId' | 'startsAt' | 'endsAt'>;

const APPOINTMENT_ENDPOINTS = {
  ROOT: '/specialist/appointments',
  ITEM: (id: string) => `/specialist/appointments/${encodeURIComponent(id)}`,
} as const;

// Formats a date as local time with its UTC offset, e.g. 2026-12-24T08:00:00+02:00.
// The API checks working hours (08:00–21:00) and "same day" against this local time,
// so toISOString() would not work: it sends UTC, and 08:00 in Kyiv would arrive as 06:00.
export const toOffsetIso = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0');
  const offset = -date.getTimezoneOffset();
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  const zone = `${pad(Math.trunc(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;

  return `${day}T${time}${offset < 0 ? '-' : '+'}${zone}`;
};

export const getAppointments = (from: Date, to: Date, signal?: AbortSignal) => {
  const query = new URLSearchParams({from: toOffsetIso(from), to: toOffsetIso(to)});

  return apiRequest<Appointment[]>(`${APPOINTMENT_ENDPOINTS.ROOT}?${query}`, {signal});
};

export const createAppointment = (input: AppointmentInput) =>
  apiRequest<Appointment>(APPOINTMENT_ENDPOINTS.ROOT, {method: HTTP_METHOD.POST, body: input});

export const updateAppointment = (id: string, input: AppointmentInput) =>
  apiRequest<Appointment>(APPOINTMENT_ENDPOINTS.ITEM(id), {method: HTTP_METHOD.PUT, body: input});

export const deleteAppointment = (id: string) =>
  apiRequest<void>(APPOINTMENT_ENDPOINTS.ITEM(id), {method: HTTP_METHOD.DELETE});
