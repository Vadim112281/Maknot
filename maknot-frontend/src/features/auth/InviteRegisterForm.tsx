import {useState, type SubmitEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';

import {registerByInvite} from '@/features/auth/api';
import {ApiError} from '@/shared/api/httpClient';
import {APP_ROUTES, getHomePath} from '@/shared/config/routes';
import {Button} from '@/shared/ui/Button/Button';
import {TextField} from '@/shared/ui/TextField/TextField';

type InviteRegisterFormProps = {token: string; onInvalidInvite: () => void;};

const getSubmitErrorMessage = (status?: number) => {
  if (status === 400) return 'Перевірте введені дані';
  if (status === 409) return 'Акаунт з цим email вже існує';

  return 'Щось пішло не так. Спробуйте ще раз';
};

export const InviteRegisterForm = ({token, onInvalidInvite}: InviteRegisterFormProps) => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<{status?: number;} | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const user = await registerByInvite(token, {fullName, email, password, phone: phone || null});
      navigate(getHomePath(user.role), {replace: true});
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 404) return onInvalidInvite();

      setError({status});
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        label="Ім'я та прізвище"
        name="fullName"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        autoComplete="name"
        maxLength={100}
        pattern=".*\S.*"
        title="Ім'я не може складатися лише з пробілів"
        required
      />
      <TextField
        label="Email"
        name="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        type="email"
        autoComplete="email"
        required
      />
      <TextField
        label="Пароль (мінімум 8 символів)"
        name="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <TextField
        label="Телефон (необов'язково, +380XXXXXXXXX)"
        name="phone"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        type="tel"
        autoComplete="tel"
        pattern="(\+380[0-9]{9})?"
        title="Формат: +380XXXXXXXXX"
      />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {getSubmitErrorMessage(error.status)}
        </p>
      )}
      {error?.status === 409 && (
        <Link to={APP_ROUTES.LOGIN} className="text-sm text-violet-700">
          Увійти
        </Link>
      )}
      <Button type="submit" disabled={isSubmitting}>
        Зареєструватися
      </Button>
    </form>
  );
};
