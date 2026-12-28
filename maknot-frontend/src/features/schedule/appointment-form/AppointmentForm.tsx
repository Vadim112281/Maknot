import {useState, type SubmitEvent} from 'react';

import {createAppointment, toOffsetIso, updateAppointment, type Appointment} from '@/features/schedule/api';
import {getErrorMessage} from '@/features/schedule/appointmentErrors';
import {ClientSelect} from '@/features/schedule/appointment-form/ClientSelect';
import {DeleteAppointment} from '@/features/schedule/appointment-form/DeleteAppointment';
import {toDateValue, toTimeValue} from '@/features/schedule/scheduleService';
import {Button} from '@/shared/ui/Button/Button';
import {TextField} from '@/shared/ui/TextField/TextField';

const DEFAULT_DURATION_MS = 60 * 60 * 1000;

type AppointmentFormProps = {
  /** An empty hour creates a new appointment, an existing appointment is edited. */
  slot: Date | Appointment;
  onSaved: (day: Date) => void;
  onBack: () => void;
};

export const AppointmentForm = ({slot, onSaved, onBack}: AppointmentFormProps) => {
  const appointment = slot instanceof Date ? undefined : slot;
  const start = slot instanceof Date ? slot : new Date(slot.startsAt);
  const [clientId, setClientId] = useState(appointment?.clientId ?? '');
  const [today] = useState(() => toDateValue(new Date()));
  const [date, setDate] = useState(() => toDateValue(start));
  const [startTime, setStartTime] = useState(() => toTimeValue(start));
  const [endTime, setEndTime] = useState(() =>
    toTimeValue(appointment ? new Date(appointment.endsAt) : new Date(start.getTime() + DEFAULT_DURATION_MS)),
  );
  const [error, setError] = useState<string | null>(null);
  // Shared by saving and cancelling, so the two requests cannot run at once.
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const startsAt = new Date(`${date}T${startTime}`);
    const endsAt = new Date(`${date}T${endTime}`);

    if (startsAt < new Date()) return setError('Не можна записати на минулий час');
    if (endsAt <= startsAt) return setError('Кінець має бути пізніше за початок');

    setError(null);
    setIsBusy(true);
    const input = {clientId, startsAt: toOffsetIso(startsAt), endsAt: toOffsetIso(endsAt)};

    try {
      if (appointment) await updateAppointment(appointment.id, input);
      else await createAppointment(input);
      onSaved(startsAt);
    } catch (error) {
      setError(getErrorMessage(error, appointment));
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <h2 className="font-semibold">{appointment ? 'Редагування запису' : 'Новий запис'}</h2>

      <fieldset disabled={isBusy} className="contents">
        <ClientSelect value={clientId} onChange={setClientId} />
        <TextField
          label="Дата"
          type="date"
          value={date}
          min={today}
          onChange={(event) => setDate(event.target.value)}
          required
        />
        <TextField
          label="Початок"
          type="time"
          value={startTime}
          min="08:00"
          max="21:00"
          onChange={(event) => setStartTime(event.target.value)}
          required
        />
        <TextField
          label="Кінець"
          type="time"
          value={endTime}
          min="08:00"
          max="21:00"
          onChange={(event) => setEndTime(event.target.value)}
          required
        />
      </fieldset>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={isBusy}>Зберегти</Button>
      {appointment && <DeleteAppointment
          appointment={appointment}
          disabled={isBusy}
          onBusyChange={setIsBusy}
          onDeleted={() => onSaved(start)}
        />}
      <Button type="button" className="bg-transparent! text-gray-600!" disabled={isBusy} onClick={onBack}>
        Назад
      </Button>
    </form>
  );
};
