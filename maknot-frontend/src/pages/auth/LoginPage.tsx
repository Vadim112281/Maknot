import {useState, type SubmitEvent} from 'react';
import {useNavigate} from 'react-router-dom';

import {login} from '@/features/auth/api';
import {getAuthError} from '@/features/auth/authErrors';
import {useFieldErrors} from '@/features/auth/useFieldErrors';
import {APP_ROUTES, getHomePath} from '@/shared/config/routes';
import {Input} from '@/shared/ui/Input/Input';
import {AuthLayout} from '@/pages/auth/AuthLayout/AuthLayout';

const PREVIEW_CARDS = [
  {time: '09:00', duration: '60 хв', title: 'Консультація', name: 'Олена К.'},
  {time: '11:30', duration: '45 хв', title: 'Заняття', name: 'Марко Д.', isCurrent: true},
  {time: '15:00', duration: '60 хв', title: 'Сеанс', name: 'Ірина С.'},
];

export const LoginPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<{message: string; fields: string[]} | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {field, formProps, messages} = useFieldErrors(error?.fields, () => setError(null));

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setIsSubmitting(true);

    try {
      const user = await login({
        email: String(form.get('email')),
        password: String(form.get('password')),
      });
      navigate(getHomePath(user.role), {replace: true});
    } catch (error) {
      setError(getAuthError(error));
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      previewCards={PREVIEW_CARDS}
      title="Ваш час. Ваш ритм."
      subtitle="Увійдіть, щоб відкрити розклад."
      error={error?.message ?? null}
      messages={messages}
      formProps={formProps}
      buttonText="Увійти"
      isSubmitting={isSubmitting}
      footerLinkTo={APP_ROUTES.REGISTER}
      footerLinkText="Створити акаунт"
      onSubmit={handleSubmit}
    >
      <Input
        aria-label="Email"
        placeholder="Email"
        {...field('email')}
        type="email"
        autoComplete="email"
        required
      />
      <Input
        aria-label="Пароль"
        placeholder="Пароль"
        {...field('password')}
        type="password"
        autoComplete="current-password"
        required
      />
    </AuthLayout>
  )
}
