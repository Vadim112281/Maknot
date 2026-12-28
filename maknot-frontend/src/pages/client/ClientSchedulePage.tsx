import {useState} from 'react';

import {ClientWeekSchedule} from '@/features/schedule/week/ClientWeekSchedule';

export function ClientSchedulePage() {
  const [selectedDay, setSelectedDay] = useState(() => new Date());

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Розклад фахівця</h1>
      <ClientWeekSchedule selectedDay={selectedDay} onSelectDay={setSelectedDay} />
    </div>
  );
}
