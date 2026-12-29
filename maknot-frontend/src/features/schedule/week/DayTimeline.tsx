import type {ReactNode} from 'react';

import {END_HOUR, getBlockPosition, HOUR_PX, HOURS, SOONEST_MS} from '@/features/schedule/scheduleService';

const MS_IN_HOUR = 3_600_000;
const ROW_CLASS = 'flex w-full items-start border-t border-white/10 pt-1 text-xs tabular-nums text-ink-muted';

export type TimeSlot = {
  startsAt: string;
  endsAt: string;
};

type DayTimelineProps<T extends TimeSlot> = {
  selectedDay: Date;
  appointments: T[];
  renderBlock: (appointment: T) => ReactNode;
  onHourClick?: (start: Date) => void;
};

export const DayTimeline = <T extends TimeSlot>({selectedDay, appointments, renderBlock, onHourClick}: DayTimelineProps<T>) => {
  const dayAppointments = appointments.filter(
    ({startsAt}) => new Date(startsAt).toDateString() === selectedDay.toDateString(),
  );

  return (
    // Only the hours scroll; the fade hides them softly under the week strip.
    <div className="min-h-0 flex-1 no-scrollbar overflow-y-auto pt-3 mask-t-from-97%">
      {dayAppointments.length === 0 && <p className="text-sm text-ink-muted">На цей день записів немає</p>}

      <div className="relative mt-2 mb-8" style={{height: HOURS.length * HOUR_PX}}>
        {HOURS.map((hour) => {
          const start = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), selectedDay.getDate(), hour);

          if (!onHourClick) {
            return (
              <div key={hour} className={ROW_CLASS} style={{height: HOUR_PX}}>
                {hour}:00
              </div>
            );
          }

          return (
            <button
              key={hour}
              type="button"
              aria-label={`Новий запис на ${hour}:00`}
              className={`${ROW_CLASS} enabled:hover:bg-white/5 disabled:opacity-50`}
              style={{height: HOUR_PX}}
              // A running hour stays enabled while the nearest bookable time still falls inside it.
              disabled={start.getTime() + MS_IN_HOUR <= new Date().getTime() + SOONEST_MS}
              onClick={() => onHourClick(start)}
            >
              {hour}:00
            </button>
          );
        })}
        <div className="absolute inset-x-0 top-full border-t border-white/10">
          <span className="text-xs tabular-nums text-ink-muted">{END_HOUR}:00</span>
        </div>

        <ul>
          {dayAppointments.map((appointment, index) => {
            const start = new Date(appointment.startsAt);
            const end = new Date(appointment.endsAt);
            const next = dayAppointments[index + 1];

            return (
              <li key={appointment.startsAt} className="absolute right-0 left-12 py-0.5" style={getBlockPosition(start, end, next && new Date(next.startsAt))}>
                {renderBlock(appointment)}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
