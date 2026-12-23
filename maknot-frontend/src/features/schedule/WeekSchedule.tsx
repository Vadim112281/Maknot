import {useEffect, useState} from 'react';

import {getAppointments, type Appointment} from '@/features/schedule/api';
import {
  addDays,
  END_HOUR,
  formatTime,
  getBlockPosition,
  getWeekStart,
  HOUR_PX,
  HOURS,
} from '@/features/schedule/scheduleService';
import {Button} from '@/shared/ui/Button';

const LOAD_STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

type LoadStatus = (typeof LOAD_STATUS)[keyof typeof LOAD_STATUS];

type WeekScheduleProps = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
  onCreate: (start: Date) => void;
  onEdit: (appointment: Appointment) => void;
};

export const WeekSchedule = ({selectedDay, onSelectDay, onCreate, onEdit}: WeekScheduleProps) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [status, setStatus] = useState<LoadStatus>(LOAD_STATUS.LOADING);
  const [attempt, setAttempt] = useState(0);

  const weekStart = getWeekStart(selectedDay);
  const weekStartTime = weekStart.getTime();

  useEffect(() => {
    const controller = new AbortController();
    const from = new Date(weekStartTime);

    getAppointments(from, addDays(from, 7), controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setAppointments(result);
        setStatus(LOAD_STATUS.SUCCESS);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus(LOAD_STATUS.ERROR);
      });

    return () => controller.abort();
  }, [weekStartTime, attempt]);

  const showWeek = (offset: number) => {
    setStatus(LOAD_STATUS.LOADING);
    onSelectDay(addDays(selectedDay, offset * 7));
  };

  const handleRetry = () => {
    setStatus(LOAD_STATUS.LOADING);
    setAttempt((value) => value + 1);
  };

  const weekDays = Array.from({length: 7}, (_, index) => addDays(weekStart, index));
  const dayAppointments = appointments.filter(
    ({startsAt}) => new Date(startsAt).toDateString() === selectedDay.toDateString(),
  );

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Попередній тиждень" className="size-11 text-2xl" onClick={() => showWeek(-1)}>
          ‹
        </button>
        <p className="font-medium">
          {selectedDay.toLocaleDateString('uk-UA', {day: 'numeric', month: 'long', year: 'numeric'})}
        </p>
        <button type="button" aria-label="Наступний тиждень" className="size-11 text-2xl" onClick={() => showWeek(1)}>
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => {
          const isSelected = day.toDateString() === selectedDay.toDateString();

          return (
            <button
              key={day.getTime()}
              type="button"
              aria-pressed={isSelected}
              className={`flex flex-col items-center rounded-lg py-2 text-sm ${isSelected ? 'bg-violet-700 text-white' : 'text-gray-600'}`}
              onClick={() => onSelectDay(day)}
            >
              <span>{day.toLocaleDateString('uk-UA', {weekday: 'short'})}</span>
              <span className="font-semibold">{day.getDate()}</span>
            </button>
          );
        })}
      </div>

      {status === LOAD_STATUS.LOADING && <p role="status">Завантаження…</p>}

      {status === LOAD_STATUS.ERROR && (
        <div className="flex flex-col gap-4">
          <p role="alert" className="text-sm text-red-600">Не вдалося завантажити розклад</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </div>
      )}

      {status === LOAD_STATUS.SUCCESS && (
        <>
          {dayAppointments.length === 0 && <p className="text-sm text-gray-600">На цей день записів немає</p>}

          <div className="relative mt-2 mb-8" style={{height: HOURS.length * HOUR_PX}}>
            {HOURS.map((hour) => {
              const start = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), selectedDay.getDate(), hour);

              return (
                <button
                  key={hour}
                  type="button"
                  aria-label={`Новий запис на ${hour}:00`}
                  className="flex w-full items-start border-t border-gray-200 text-xs text-gray-500 enabled:hover:bg-gray-50 disabled:opacity-50"
                  style={{height: HOUR_PX}}
                  // TODO: the current hour is disabled although its later minutes are still free, so after 20:00
                  // nothing can be added for today. Disable a row only once its hour has ended and
                  // prefill the form with the nearest future time.
                  disabled={start < new Date()}
                  onClick={() => onCreate(start)}
                >
                  {hour}:00
                </button>
              );
            })}
            <div className="absolute inset-x-0 top-full border-t border-gray-200">
              <span className="text-xs text-gray-500">{END_HOUR}:00</span>
            </div>

            <ul>
              {dayAppointments.map((appointment, index) => {
                const start = new Date(appointment.startsAt);
                const end = new Date(appointment.endsAt);
                const next = dayAppointments[index + 1];

                return (
                  <li key={appointment.id} className="absolute right-0 left-12" style={getBlockPosition(start, end, next && new Date(next.startsAt))}>
                    <button
                      type="button"
                      className="flex size-full items-start gap-1 overflow-hidden rounded-lg border border-violet-300 bg-violet-100 px-2 text-left text-xs disabled:opacity-60"
                      disabled={start < new Date()}
                      onClick={() => onEdit(appointment)}
                    >
                      <span className="font-medium">{appointment.clientName}</span>
                      {formatTime(start)}–{formatTime(end)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
};
