import {useEffect, useState} from 'react';

import {getClientAppointments, type ClientAppointment} from '@/features/schedule/api';

export const useNextAppointment = () => {
  // undefined: loading, null: no upcoming appointment.
  const [appointment, setAppointment] = useState<ClientAppointment | null>();
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const now = new Date();
    const nextYear = new Date(now);
    nextYear.setFullYear(now.getFullYear() + 1);

    // The API filters by start time, so ask from midnight to keep the visit that is in progress.
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    getClientAppointments(today, nextYear, controller.signal)
      .then((list) => {
        const upcoming = list
          .filter(({isMine, endsAt}) => isMine && new Date(endsAt) > now)
          .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
        setAppointment(upcoming[0] ?? null);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setHasError(false);
    setAttempt((current) => current + 1);
  };

  return {appointment, hasError, retry};
};
