import {useQuery} from '@tanstack/react-query';
import type {ReactNode} from 'react';

import {ChevronIcon} from '@/shared/ui/ChevronIcon/ChevronIcon';
import {addDays, getWeekStart} from '@/features/schedule/scheduleService';
import {DayTimeline, type TimeSlot} from '@/features/schedule/week/DayTimeline';
import {WeekStrip} from '@/features/schedule/week/WeekStrip';
import {Button} from '@/shared/ui/Button/Button';
import {RoundButton} from '@/shared/ui/RoundButton/RoundButton';

type WeekScheduleProps<T extends TimeSlot> = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
  // Cache name of these appointments; the week start is added to it.
  queryKey: string;
  loadAppointments: (from: Date, to: Date, signal: AbortSignal) => Promise<T[]>;
  renderBlock: (appointment: T) => ReactNode;
  onHourClick?: (start: Date) => void;
};

export const WeekSchedule = <T extends TimeSlot>({selectedDay, onSelectDay, queryKey, loadAppointments, renderBlock, onHourClick}: WeekScheduleProps<T>) => {
  const weekStart = getWeekStart(selectedDay);

  const {data, isPending, refetch} = useQuery({
    queryKey: [queryKey, weekStart.getTime()],
    queryFn: ({signal}) => loadAppointments(weekStart, addDays(weekStart, 7), signal),
  });
  const appointments = data ?? [];

  const showWeek = (direction: -1 | 1) => onSelectDay(addDays(selectedDay, direction * 7));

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

      {isPending && <p role="status">Завантаження…</p>}

      {!isPending && !data && (
        <div className="flex flex-col gap-4">
          <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити розклад</p>
          <Button type="button" onClick={() => refetch()}>Спробувати ще раз</Button>
        </div>
      )}

      {data && (
        <DayTimeline selectedDay={selectedDay} appointments={appointments} renderBlock={renderBlock} onHourClick={onHourClick} />
      )}
    </div>
  );
};
