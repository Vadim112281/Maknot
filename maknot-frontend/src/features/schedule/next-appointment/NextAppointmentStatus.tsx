import {Button} from '@/shared/ui/Button/Button';

type NextAppointmentStatusProps = {hasError: boolean; onRetry: () => void; isEmpty: boolean};

// What to show while there is no appointment to show: loading, error or nothing planned.
export const NextAppointmentStatus = ({hasError, onRetry, isEmpty}: NextAppointmentStatusProps) => {
  if (hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити запис</p>
        <Button type="button" onClick={onRetry}>Спробувати ще раз</Button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div role="status" className="flex flex-col gap-1">
        <p className="text-2xl font-bold">Візит ще не призначено</p>
        <p className="text-ink-muted">Коли фахівець вас запише, час з'явиться тут</p>
      </div>
    );
  }

  return <p role="status" className="text-ink-muted">Завантаження…</p>;
};
