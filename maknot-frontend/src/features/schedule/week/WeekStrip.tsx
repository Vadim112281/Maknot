import {addDays, getWeekStart} from '@/features/schedule/scheduleService';

type WeekStripProps = {
  selectedDay: Date;
  busyDays: Set<string>;
  onSelectDay: (day: Date) => void;
};

export const WeekStrip = ({selectedDay, busyDays, onSelectDay}: WeekStripProps) => {
  const weekStart = getWeekStart(selectedDay);
  const weekDays = Array.from({length: 7}, (_, index) => addDays(weekStart, index));

  return (
    <div className="grid grid-cols-7 gap-1">
      {weekDays.map((day) => {
        const isSelected = day.toDateString() === selectedDay.toDateString();
        const hasAppointments = busyDays.has(day.toDateString());

        return (
          <button
            key={day.getTime()}
            type="button"
            aria-pressed={isSelected}
            className={`flex flex-col items-center gap-0.5 rounded-full py-2 text-sm ${isSelected ? 'bg-ink text-ink-inverse' : 'text-ink-muted'}`}
            onClick={() => onSelectDay(day)}
          >
            <span>{day.toLocaleDateString('uk-UA', {weekday: 'short'})}</span>
            <span className="text-lg font-bold tabular-nums">{day.getDate()}</span>
            <span aria-hidden="true" className={`size-1.5 rounded-full ${hasAppointments ? 'bg-current' : ''}`} />
            {hasAppointments && <span className="sr-only">є записи</span>}
          </button>
        );
      })}
    </div>
  );
};
