import {getAppointments, type Appointment} from '@/features/schedule/api';
import {formatTime} from '@/features/schedule/scheduleService';
import {WeekSchedule} from '@/features/schedule/week/WeekSchedule';

type SpecialistWeekScheduleProps = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
  onCreate: (start: Date) => void;
  onEdit: (appointment: Appointment) => void;
};

export const SpecialistWeekSchedule = ({selectedDay, onSelectDay, onCreate, onEdit}: SpecialistWeekScheduleProps) => (
  <WeekSchedule
    selectedDay={selectedDay}
    onSelectDay={onSelectDay}
    queryKey="appointments"
    loadAppointments={getAppointments}
    onHourClick={onCreate}
    renderBlock={(appointment) => {
      const start = new Date(appointment.startsAt);

      return (
        <button
          type="button"
          className="flex size-full gap-3 overflow-hidden rounded-2xl border border-white/14 bg-surface px-3 text-left leading-tight disabled:opacity-50"
          disabled={start < new Date()}
          onClick={() => onEdit(appointment)}
        >
          <span aria-hidden="true" className="my-1 w-1 shrink-0 self-stretch rounded-full bg-ink" />
          <span className="flex min-w-0 items-baseline gap-2 self-center">
            <span className="truncate font-semibold">{appointment.clientName}</span>
            <span className="shrink-0 tabular-nums">
              {formatTime(start)}–{formatTime(new Date(appointment.endsAt))}
            </span>
          </span>
        </button>
      );
    }}
  />
);
