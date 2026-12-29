import {useEffect, useState, type ReactNode} from 'react';

import {ChevronIcon} from '@/features/schedule/ChevronIcon';
import {addDays, getWeekStart} from '@/features/schedule/scheduleService';
import {DayTimeline, type TimeSlot} from '@/features/schedule/week/DayTimeline';
import {WeekStrip} from '@/features/schedule/week/WeekStrip';
import {Button} from '@/shared/ui/Button/Button';
import {RoundButton} from '@/shared/ui/RoundButton/RoundButton';

const LOAD_STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

type LoadStatus = (typeof LOAD_STATUS)[keyof typeof LOAD_STATUS];

type WeekScheduleProps<T extends TimeSlot> = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
  // Pass a module-level function: a new reference refetches the week.
  loadAppointments: (from: Date, to: Date, signal: AbortSignal) => Promise<T[]>;
  renderBlock: (appointment: T) => ReactNode;
  onHourClick?: (start: Date) => void;
};

export const WeekSchedule = <T extends TimeSlot>({selectedDay, onSelectDay, loadAppointments, renderBlock, onHourClick}: WeekScheduleProps<T>) => {
  const [appointments, setAppointments] = useState<T[]>([]);
  const [status, setStatus] = useState<LoadStatus>(LOAD_STATUS.LOADING);
  const [attempt, setAttempt] = useState(0);

  const weekStart = getWeekStart(selectedDay);
  const weekStartTime = weekStart.getTime();

  useEffect(() => {
    const controller = new AbortController();
    const from = new Date(weekStartTime);

    loadAppointments(from, addDays(from, 7), controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setAppointments(result);
        setStatus(LOAD_STATUS.SUCCESS);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus(LOAD_STATUS.ERROR);
      });

    return () => controller.abort();
  }, [weekStartTime, attempt, loadAppointments]);

  const showWeek = (direction: -1 | 1) => {
    setStatus(LOAD_STATUS.LOADING);
    onSelectDay(addDays(selectedDay, direction * 7));
  };

  const handleRetry = () => {
    setStatus(LOAD_STATUS.LOADING);
    setAttempt((value) => value + 1);
  };

  // Dates that have appointments: they get a dot in the day strip.
  const busyDays = new Set(appointments.map(({startsAt}) => new Date(startsAt).toDateString()));

  return (
    <div className="flex h-full w-full flex-col gap-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Розклад</h1>
          <div className="flex gap-2">
            <RoundButton aria-label="Попередній тиждень" onClick={() => showWeek(-1)}>
              <ChevronIcon />
            </RoundButton>
            <RoundButton aria-label="Наступний тиждень" onClick={() => showWeek(1)}>
              <ChevronIcon className="rotate-180" />
            </RoundButton>
          </div>
        </div>
        <p className="text-ink-muted first-letter:uppercase">
          {selectedDay.toLocaleDateString('uk-UA', {weekday: 'long', day: 'numeric', month: 'long'})}
        </p>
      </div>

      <WeekStrip selectedDay={selectedDay} busyDays={busyDays} onSelectDay={onSelectDay} />

      {status === LOAD_STATUS.LOADING && <p role="status">Завантаження…</p>}

      {status === LOAD_STATUS.ERROR && (
        <div className="flex flex-col gap-4">
          <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити розклад</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </div>
      )}

      {status === LOAD_STATUS.SUCCESS && (
        <DayTimeline selectedDay={selectedDay} appointments={appointments} renderBlock={renderBlock} onHourClick={onHourClick} />
      )}
    </div>
  );
};
