import {useState, type ComponentProps, type SubmitEvent} from 'react';

import {ChevronIcon} from '@/shared/ui/ChevronIcon/ChevronIcon';
import {createAppointment, toOffsetIso, updateAppointment, type Appointment} from '@/features/schedule/api';
import {getErrorMessage} from '@/features/schedule/appointmentErrors';
import {ClientSelect} from '@/features/schedule/appointment-form/ClientSelect';
import {DeleteAppointment} from '@/features/schedule/appointment-form/DeleteAppointment';
import {END_HOUR, SOONEST_MS, toDateValue, toTimeValue} from '@/features/schedule/scheduleService';
import {Button} from '@/shared/ui/Button/Button';
import {FieldGroup} from '@/shared/ui/FieldGroup/FieldGroup';
import {Input} from '@/shared/ui/Input/Input';
import {RoundButton} from '@/shared/ui/RoundButton/RoundButton';

const DEFAULT_DURATION_MS = 60 * 60 * 1000;

const FieldRow = ({label, ...props}: ComponentProps<'input'> & {label: string}) => (
  <label className="flex items-center justify-between gap-3 px-4">
    <span className="text-ink-muted">{label}</span>
    <Input className="w-auto! min-w-0 px-0! text-right tabular-nums [&::-webkit-date-and-time-value]:text-right" {...props} />
  </label>
);

type AppointmentFormProps = {
  /** An empty hour creates a new appointment, an existing appointment is edited. */
  slot: Date | Appointment;
  onSaved: (day: Date) => void;
  onBack: () => void;
};

export const AppointmentForm = ({slot, onSaved, onBack}: AppointmentFormProps) => {
  const appointment = slot instanceof Date ? undefined : slot;
  // The current hour has already started: offer the nearest time that can still be booked.
  const [start] = useState(() => {
    if (!(slot instanceof Date)) return new Date(slot.startsAt);
    return slot < new Date() ? new Date(Date.now() + SOONEST_MS) : slot;
  });
  const [clientId, setClientId] = useState(appointment?.clientId ?? '');
  const [today] = useState(() => toDateValue(new Date()));
  const [date, setDate] = useState(() => toDateValue(start));
  const [startTime, setStartTime] = useState(() => toTimeValue(start));
  const [endTime, setEndTime] = useState(() =>
    toTimeValue(
      appointment
        ? new Date(appointment.endsAt)
        : new Date(Math.min(start.getTime() + DEFAULT_DURATION_MS, new Date(start).setHours(END_HOUR, 0, 0, 0))),
    ),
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
    <form data-no-swipe onSubmit={handleSubmit} className="flex min-h-full w-full flex-col gap-5">
      <div className="flex items-center gap-3">
        <RoundButton aria-label="Назад" disabled={isBusy} onClick={onBack}>
          <ChevronIcon />
        </RoundButton>
        <h1 className="text-3xl font-bold tracking-tight">{appointment ? 'Запис' : 'Новий запис'}</h1>
      </div>

      <div className="glass flex flex-col gap-3.5 rounded-4xl p-4.5">
        <fieldset disabled={isBusy} className="contents">
          <ClientSelect value={clientId} onChange={setClientId} />
          <FieldGroup>
            <FieldRow
              label="Дата"
              type="date"
              value={date}
              min={today}
              onChange={(event) => setDate(event.target.value)}
              required
            />
            <FieldRow
              label="Початок"
              type="time"
              value={startTime}
              min="08:00"
              max="21:00"
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
            <FieldRow
              label="Кінець"
              type="time"
              value={endTime}
              min="08:00"
              max="21:00"
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
          </FieldGroup>
        </fieldset>

        {error && <p role="alert" className="text-sm text-danger-on-dark">{error}</p>}
        <Button type="submit" disabled={isBusy}>Зберегти</Button>
      </div>
      {appointment && <DeleteAppointment
          appointment={appointment}
          disabled={isBusy}
          onBusyChange={setIsBusy}
          onDeleted={() => onSaved(start)}
        />}
    </form>
  );
};
