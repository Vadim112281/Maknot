import {toOffsetIso} from '@/features/schedule/api';

export const START_HOUR = 8;
export const END_HOUR = 21;
export const HOUR_PX = 64;
// How far ahead of now a new appointment starts when its hour is already running.
export const SOONEST_MS = 5 * 60 * 1000;
const DAY_MINUTES = (END_HOUR - START_HOUR) * 60;
const MIN_BLOCK_MINUTES = 20;
export const HOURS = Array.from({length: END_HOUR - START_HOUR}, (_, index) => START_HOUR + index);

// Adds days to a date, e.g. 23 December + 7 = 30 December. The time becomes 00:00.
export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const getWeekStart = (date: Date) => addDays(date, -((date.getDay() + 6) % 7));

// The date and time inputs take parts of the local ISO string: 2026-12-24T13:00:00+02:00.
export const toDateValue = (date: Date) => toOffsetIso(date).slice(0, 10);
export const toTimeValue = (date: Date) => toOffsetIso(date).slice(11, 16);

export const formatTime = (date: Date) =>
  date.toLocaleTimeString('uk-UA', {hour: '2-digit', minute: '2-digit'});

const getGridMinutes = (date: Date) => {
  const minutes = (date.getHours() - START_HOUR) * 60 + date.getMinutes();

  return Math.min(Math.max(minutes, 0), DAY_MINUTES);
};

// An appointment made in another time zone may fall outside the grid: it is pinned to the edge.
// A short block is stretched to stay readable, but never over the next appointment.
export const getBlockPosition = (start: Date, end: Date, nextStart?: Date) => {
  const startMinutes = getGridMinutes(start);
  const top = startMinutes === DAY_MINUTES ? DAY_MINUTES - MIN_BLOCK_MINUTES : startMinutes;
  const limit = nextStart ? getGridMinutes(nextStart) : DAY_MINUTES;
  const height = Math.max(getGridMinutes(end) - top, Math.min(MIN_BLOCK_MINUTES, limit - top));

  return {top: (top / 60) * HOUR_PX, height: (height / 60) * HOUR_PX};
};

const MS_IN_MINUTE = 60_000;

export const getAppointmentLabels = (startsAt: string, endsAt: string) => {
  const start = new Date(startsAt);
  const isToday = start.toDateString() === new Date().toDateString();

  return {
    time: formatTime(start),
    day: isToday ? 'Сьогодні' : start.toLocaleDateString('uk-UA', {weekday: 'long', day: 'numeric', month: 'long'}),
    minutes: Math.round((Date.parse(endsAt) - start.getTime()) / MS_IN_MINUTE),
  };
};
