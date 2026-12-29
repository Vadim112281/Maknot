import {useState} from 'react';

import {ClientWeekSchedule} from '@/features/schedule/week/ClientWeekSchedule';

export function ClientSchedulePage() {
  const [selectedDay, setSelectedDay] = useState(() => new Date());

  return <ClientWeekSchedule selectedDay={selectedDay} onSelectDay={setSelectedDay} />;
}
