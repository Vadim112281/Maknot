import {useState, type InvalidEvent, type SyntheticEvent} from 'react';

const REQUIRED_MESSAGES: Record<string, string> = {
  fullName: "Введіть ім'я та прізвище",
  email: 'Введіть email',
  password: 'Введіть пароль',
}

const getFieldError = ({name, validity, title, minLength, validationMessage}: HTMLInputElement) => {
  if (validity.valid) return ''
  if (validity.valueMissing) return REQUIRED_MESSAGES[name]
  if (validity.typeMismatch) return 'Введіть email у форматі name@example.com'
  if (validity.tooShort) return `Пароль має містити щонайменше ${minLength} символів`
  if (validity.patternMismatch) return title

  return validationMessage
}

export const useFieldErrors = (errorFields: string[] = [], onInput: () => void) => {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const messages = Object.entries(fieldErrors).filter(([, message]) => message);

  const validate = ({target}: SyntheticEvent) => {
    if (!(target instanceof HTMLInputElement)) return;
    setFieldErrors((errors) => ({...errors, [target.name]: getFieldError(target)}));
  };

  const field = (name: string) => {
    const describedBy = [fieldErrors[name] && `${name}-error`, errorFields.includes(name) && 'form-error']
      .filter(Boolean)
      .join(' ');

    return {name, 'aria-invalid': Boolean(describedBy), 'aria-describedby': describedBy || undefined};
  };

  const formProps = {
    onInvalid: (event: InvalidEvent<HTMLFormElement>) => {
      event.preventDefault();
      validate(event);
      if (event.target === event.currentTarget.querySelector('input:invalid')) {
        (event.target as HTMLInputElement).focus();
      }
    },
    onBlur: validate,
    onInput: (event: SyntheticEvent) => {
      onInput();
      // While typing, only a field that already shows an error is re-checked.
      if (event.target instanceof HTMLInputElement && fieldErrors[event.target.name]) validate(event);
    },
  };

  return {field, formProps, messages};
};
