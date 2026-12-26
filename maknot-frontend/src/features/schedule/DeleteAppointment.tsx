import {useState} from 'react';

import {deleteAppointment, type Appointment} from '@/features/schedule/api';
import {getErrorMessage} from '@/features/schedule/appointmentErrors';
import {Button} from '@/shared/ui/Button/Button';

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
      <Button
        type="button"
        className="border border-red-600 bg-transparent! text-red-600!"
        disabled={disabled}
        onClick={handleDelete}
      >
        Скасувати запис
      </Button>
    </>
  );
};
