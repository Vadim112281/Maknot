import {getClientAppointments} from '@/features/schedule/api';
import {formatTime} from '@/features/schedule/scheduleService';
import {WeekSchedule} from '@/features/schedule/week/WeekSchedule';

type ClientWeekScheduleProps = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
};

export const ClientWeekSchedule = ({selectedDay, onSelectDay}: ClientWeekScheduleProps) => (
  <WeekSchedule
    selectedDay={selectedDay}
    onSelectDay={onSelectDay}
    queryKey="client-appointments"
    loadAppointments={getClientAppointments}
    renderBlock={({startsAt, endsAt, isMine}) => (
      <div
        className={`flex size-full items-center gap-2 overflow-hidden rounded-2xl border px-3 text-sm leading-tight ${isMine ? 'border-ink bg-ink text-ink-inverse' : 'border-dashed border-white/25 text-ink-muted'}`}
      >
        <span className={isMine ? 'text-lg font-bold' : 'font-semibold'}>{isMine ? 'Ви' : 'Зайнято'}</span>
        <span className="tabular-nums">{formatTime(new Date(startsAt))}–{formatTime(new Date(endsAt))}</span>
      </div>
    )}
  />
);
