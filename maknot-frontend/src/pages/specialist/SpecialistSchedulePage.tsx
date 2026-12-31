import {useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';

import type {Appointment} from '@/features/schedule/api';
import {AppointmentForm} from '@/features/schedule/appointment-form/AppointmentForm';
import {SpecialistWeekSchedule} from '@/features/schedule/week/SpecialistWeekSchedule';

export const SpecialistSchedulePage = () => {
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  // What was tapped: an empty hour (its date) or an appointment. null shows the week.
  const [selectedSlot, setSelectedSlot] = useState<Date | Appointment | null>(null);

  const queryClient = useQueryClient();

  const handleSaved = (day: Date) => {
    // Cached weeks are outdated after an appointment is saved or cancelled.
    queryClient.removeQueries({queryKey: ['appointments']});
    setSelectedDay(day);
    setSelectedSlot(null);
  };

  return selectedSlot ? (
    <AppointmentForm slot={selectedSlot} onSaved={handleSaved} onBack={() => setSelectedSlot(null)} />
  ) : (
    <SpecialistWeekSchedule
      selectedDay={selectedDay}
      onSelectDay={setSelectedDay}
      onCreate={setSelectedSlot}
      onEdit={setSelectedSlot}
    />
  );
};
