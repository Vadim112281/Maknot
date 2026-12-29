import {getAppointments, type Appointment} from '@/features/schedule/api';
import {formatTime} from '@/features/schedule/scheduleService';
import {WeekGrid} from '@/features/schedule/week/WeekGrid';

type WeekScheduleProps = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
  onCreate: (start: Date) => void;
  onEdit: (appointment: Appointment) => void;
};

export const WeekSchedule = ({selectedDay, onSelectDay, onCreate, onEdit}: WeekScheduleProps) => (
  <WeekGrid
    selectedDay={selectedDay}
    onSelectDay={onSelectDay}
    load={getAppointments}
    onHourClick={onCreate}
    renderBlock={(appointment) => {
      const start = new Date(appointment.startsAt);

      return (
        <button
          type="button"
          className="flex size-full items-start gap-1 overflow-hidden rounded-lg border border-violet-300 bg-violet-100 px-2 text-left text-xs disabled:opacity-60"
          disabled={start < new Date()}
          onClick={() => onEdit(appointment)}
        >
          <span className="font-medium">{appointment.clientName}</span>
          {formatTime(start)}–{formatTime(new Date(appointment.endsAt))}
        </button>
      );
    }}
  />
);
