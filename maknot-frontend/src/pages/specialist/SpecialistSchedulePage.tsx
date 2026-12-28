import {useState} from 'react';

import type {Appointment} from '@/features/schedule/api';
import {AppointmentForm} from '@/features/schedule/appointment-form/AppointmentForm';
import {WeekSchedule} from '@/features/schedule/week/WeekSchedule';

export function SpecialistSchedulePage() {
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  // What was tapped: an empty hour (its date) or an appointment. null shows the week.
  const [selectedSlot, setSelectedSlot] = useState<Date | Appointment | null>(null);

  const handleSaved = (day: Date) => {
    setSelectedDay(day);
    setSelectedSlot(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Розклад</h1>
      {selectedSlot ? (
        <AppointmentForm slot={selectedSlot} onSaved={handleSaved} onBack={() => setSelectedSlot(null)} />
      ) : (
        <WeekSchedule
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
          onCreate={setSelectedSlot}
          onEdit={setSelectedSlot}
        />
      )}
    </div>
  );
}
