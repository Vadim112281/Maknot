import {useState} from 'react';

import {deleteAppointment, type Appointment} from '@/features/schedule/api';
import {getErrorMessage} from '@/features/schedule/appointmentErrors';

type DeleteAppointmentProps = {
  appointment: Appointment;
  disabled: boolean;
  onBusyChange: (isBusy: boolean) => void;
  onDeleted: () => void;
};

export const DeleteAppointment = ({appointment, disabled, onBusyChange, onDeleted}: DeleteAppointmentProps) => {
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!window.confirm('Скасувати запис? Його буде видалено.')) return;

    setError(null);
    onBusyChange(true);

    try {
      await deleteAppointment(appointment.id);
      onDeleted();
    } catch (error) {
      setError(getErrorMessage(error, appointment));
      onBusyChange(false);
    }
  };

  return (
    <>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button
        type="button"
        className="rounded-lg border border-red-600 px-4 py-3 font-semibold text-red-600 disabled:opacity-50"
        disabled={disabled}
        onClick={handleDelete}
      >
        Скасувати запис
      </button>
    </>
  );
};
