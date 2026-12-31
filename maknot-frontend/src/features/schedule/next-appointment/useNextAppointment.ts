import {useQuery} from '@tanstack/react-query';

import {getClientAppointments} from '@/features/schedule/api';

export const useNextAppointment = () => {
  // data is undefined while loading, null when there is no upcoming appointment.
  const {data: appointment, isPending, refetch} = useQuery({queryKey: ['next-appointment'], queryFn: async ({signal}) => {
    const now = new Date();
    const nextYear = new Date(now);
    nextYear.setFullYear(now.getFullYear() + 1);

    // The API filters by start time, so ask from midnight to keep the visit that is in progress.
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const list = await getClientAppointments(today, nextYear, signal);
    const upcoming = list
      .filter(({isMine, endsAt}) => isMine && new Date(endsAt) > now)
      .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));

    return upcoming[0] ?? null;
  }});

  return {appointment, hasError: !isPending && appointment === undefined, retry: () => refetch()};
};
