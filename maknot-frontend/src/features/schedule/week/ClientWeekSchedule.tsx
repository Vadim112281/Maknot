import {getClientAppointments} from '@/features/schedule/api';
import {formatTime} from '@/features/schedule/scheduleService';
import {WeekGrid} from '@/features/schedule/week/WeekGrid';

type ClientWeekScheduleProps = {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
};

export const ClientWeekSchedule = ({selectedDay, onSelectDay}: ClientWeekScheduleProps) => (
  <WeekGrid
    selectedDay={selectedDay}
    onSelectDay={onSelectDay}
    load={getClientAppointments}
    renderBlock={({startsAt, endsAt, isMine}) => (
      <div
        className={`flex size-full items-start gap-1 overflow-hidden rounded-lg border px-2 text-xs ${isMine ? 'border-violet-300 bg-violet-100' : 'border-gray-300 bg-gray-100 text-gray-600'}`}
      >
        <span className="font-medium">{isMine ? 'Ви' : 'Зайнято'}</span>
        {formatTime(new Date(startsAt))}–{formatTime(new Date(endsAt))}
      </div>
    )}
  />
);
