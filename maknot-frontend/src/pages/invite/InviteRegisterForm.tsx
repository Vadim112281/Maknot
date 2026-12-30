import {useState, type SubmitEvent} from 'react';
import {useNavigate} from 'react-router-dom';

import {registerByInvite} from '@/features/auth/api';
import {useFieldErrors} from '@/features/auth/useFieldErrors';
import {AuthLayout} from '@/pages/auth/AuthLayout/AuthLayout';
import {ApiError} from '@/shared/api/httpClient';
import {APP_ROUTES, getHomePath} from '@/shared/config/routes';
import {Input} from '@/shared/ui/Input/Input';

// Static sample visits, never real data.
const PREVIEW_CARDS = [
  {time: '10:00', title: 'Ваш візит', name: '60 хв'},
  {time: '14:30', title: 'Ваш наступний візит', name: '45 хв', isCurrent: true},
];

type InviteRegisterFormProps = {token: string; specialistName: string; onInvalidInvite: () => void;};

const getSubmitError = (status?: number) => {
  if (status === 400) return {status, message: 'Перевірте введені дані', fields: []};
  if (status === 409) return {status, message: 'Акаунт з цим email вже існує', fields: ['email']};

  return {status, message: 'Щось пішло не так. Спробуйте ще раз', fields: []};
};

export const InviteRegisterForm = ({token, specialistName, onInvalidInvite}: InviteRegisterFormProps) => {
  const navigate = useNavigate();
  const [error, setError] = useState<ReturnType<typeof getSubmitError> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {field, formProps, messages} = useFieldErrors(error?.fields, () => setError(null));

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setIsSubmitting(true);

    try {
      const user = await registerByInvite(token, {
        fullName: String(form.get('fullName')),
        email: String(form.get('email')),
        password: String(form.get('password')),
        phone: String(form.get('phone')) || null,
      });
      navigate(getHomePath(user.role), {replace: true});
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 404) return onInvalidInvite();

      setError(getSubmitError(status));
      setIsSubmitting(false);
    }
  };

  const isEmailTaken = error?.status === 409;

  return (
    <AuthLayout
      previewCards={PREVIEW_CARDS}
      title={<>Вас запрошує<br />{specialistName}</>}
      subtitle="Зареєструйтесь, щоб бачити свої візити."
      error={error?.message ?? null}
      messages={messages}
      formProps={formProps}
      buttonText="Зареєструватися"
      isSubmitting={isSubmitting}
      footerLinkTo={isEmailTaken ? APP_ROUTES.LOGIN : undefined}
      footerLinkText="Увійти"
      onSubmit={handleSubmit}
    >
      <Input
        aria-label="Ім'я та прізвище"
        placeholder="Ім'я та прізвище"
        {...field('fullName')}
        autoComplete="name"
        maxLength={100}
        pattern=".*\S.*"
        title="Ім'я не може складатися лише з пробілів"
        required
      />
      <Input
        aria-label="Email"
        placeholder="Email"
        {...field('email')}
        type="email"
        autoComplete="email"
        required
      />
      <Input
        aria-label="Пароль (мінімум 8 символів)"
        placeholder="Пароль (мінімум 8 символів)"
        {...field('password')}
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <Input
        aria-label="Телефон (необов'язково, +380XXXXXXXXX)"
        placeholder="Телефон (необов'язково)"
        {...field('phone')}
        type="tel"
        autoComplete="tel"
        pattern="(\+380[0-9]{9})?"
        title="Формат: +380XXXXXXXXX"
      />
    </AuthLayout>
  );
};
