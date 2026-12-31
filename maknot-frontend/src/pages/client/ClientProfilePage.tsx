import {useQuery} from '@tanstack/react-query';

import {AccountButton} from '@/features/auth/AccountButton';
import {NextAppointmentStatus} from '@/features/schedule/next-appointment/NextAppointmentStatus';
import {getAppointmentLabels} from '@/features/schedule/scheduleService';
import {useNextAppointment} from '@/features/schedule/next-appointment/useNextAppointment';
import {SpecialistCard} from '@/features/specialist-profile/SpecialistCard';
import {getClientSpecialist} from '@/features/specialist-profile/api';
import {Button} from '@/shared/ui/Button/Button';

export const ClientProfilePage = () => {
  const {data: profile, isPending, refetch} = useQuery({queryKey: ['specialist'], queryFn: ({signal}) => getClientSpecialist(signal)});
  const next = useNextAppointment();

  const renderContent = () => {
    if (profile) {
      return (
        <div className="glass rounded-4xl p-5.5">
          <SpecialistCard fullName={profile.fullName} subtitle={profile.phone}>
            {profile.description && <p className="whitespace-pre-line wrap-anywhere">{profile.description}</p>}
            {profile.phone && (
              <a
                href={`tel:${profile.phone}`}
                className="rounded-full bg-ink py-3.5 text-center font-semibold text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Подзвонити
              </a>
            )}
          </SpecialistCard>
        </div>
      );
    }

    if (!isPending) {
      return (
        <>
          <p role="alert" className="text-sm text-danger-on-dark">Не вдалося завантажити профіль</p>
          <Button type="button" onClick={() => refetch()}>Спробувати ще раз</Button>
        </>
      );
    }

    return <p role="status">Завантаження…</p>;
  };

  const renderNextVisit = () => {
    if (!next.appointment) {
      return <NextAppointmentStatus hasError={next.hasError} onRetry={next.retry} isEmpty={next.appointment === null} />;
    }

    const {time, day, minutes} = getAppointmentLabels(next.appointment.startsAt, next.appointment.endsAt);

    return (
      <>
        <p className="text-7xl font-bold tracking-tighter tabular-nums">{time}</p>
        <p className="text-xl font-bold first-letter:uppercase">{day}</p>
        <p className="text-ink-muted">{minutes} хв</p>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Мій профіль</h1>
        <AccountButton />
      </div>
      <section className="glass rounded-4xl p-6">
        <h2 className="mb-1 text-ink-muted">Ваш наступний візит</h2>
        {renderNextVisit()}
      </section>
      <h2 className="mt-2 font-semibold">Ваш фахівець</h2>
      {renderContent()}
    </div>
  );
};
