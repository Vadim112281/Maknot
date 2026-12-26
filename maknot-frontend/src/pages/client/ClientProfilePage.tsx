import {useEffect, useState} from 'react';

import {LogoutButton} from '@/features/auth/LogoutButton';
import {getClientSpecialist, type Profile} from '@/features/specialist-profile/api';
import {Button} from '@/shared/ui/Button/Button';

export const ClientProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getClientSpecialist(controller.signal)
      .then(setProfile)
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });

    return () => controller.abort();
  }, [attempt]);

  const handleRetry = () => {
    setHasError(false);
    setAttempt((current) => current + 1);
  };

  const renderContent = () => {
    if (profile) {
      return (
        <>
          <p className="font-medium">{profile.fullName}</p>
          {profile.description && <p className="whitespace-pre-line wrap-anywhere">{profile.description}</p>}
          {profile.phone && (
            <a href={`tel:${profile.phone}`} className="py-2 text-violet-700 underline">{profile.phone}</a>
          )}
        </>
      );
    }

    if (hasError) {
      return (
        <>
          <p role="alert" className="text-sm text-red-600">Не вдалося завантажити профіль</p>
          <Button type="button" onClick={handleRetry}>Спробувати ще раз</Button>
        </>
      );
    }

    return <p role="status">Завантаження…</p>;
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-xl font-semibold">Профіль фахівця</h1>
      {renderContent()}
      <LogoutButton />
    </div>
  );
};
