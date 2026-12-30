import {type ComponentProps, type ReactNode} from 'react';
import {Link} from 'react-router-dom';

import {Button} from '@/shared/ui/Button/Button';
import {PreviewCard, type PreviewCardProps} from '@/pages/auth/AuthLayout/PreviewCard';

type AuthLayoutProps = Pick<ComponentProps<'form'>, 'onSubmit' | 'children'> & {
  formProps: Pick<ComponentProps<'form'>, 'onInvalid' | 'onBlur' | 'onInput'>;
  messages: [name: string, message: string][];
  previewCards: PreviewCardProps[];
  title: ReactNode;
  subtitle?: string;
  error: string | null;
  buttonText: string;
  isSubmitting: boolean;
  footerLinkTo?: string;
  footerLinkText?: string;
};

export const AuthLayout = ({
  formProps,
  messages,
  previewCards,
  title,
  subtitle,
  error,
  buttonText,
  isSubmitting,
  footerLinkTo,
  footerLinkText,
  onSubmit,
  children,
}: AuthLayoutProps) => (
  <div className="fixed inset-0 flex flex-col overflow-y-auto bg-linear-to-b from-page via-page-middle via-55% to-page-end px-5 pt-4 pb-12 font-auth text-ink">
    <div className="mx-auto my-auto w-full max-w-sm">
      {/* Static sample day, never real data. Gives way on low screens so the form fits without scrolling. */}
      <div aria-hidden="true" className="mb-7 flex flex-col items-center gap-2.5 short:hidden">
        {previewCards.map((card) => (
          <PreviewCard key={card.time} {...card} />
        ))}
      </div>

      <h1 className="text-center text-3xl leading-tight font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 text-center text-balance text-base text-ink-muted">{subtitle}</p>}

      <form onSubmit={onSubmit} {...formProps} className="glass mt-6 flex flex-col gap-3.5 rounded-4xl p-4.5">
        <div className="divide-y divide-white/12 overflow-hidden rounded-2xl border border-white/12 bg-white/7 *:first:rounded-t-2xl *:last:rounded-b-2xl">
          {children}
        </div>

        {(messages.length > 0 || error) && (
          <div role="alert" className="text-sm text-danger-on-dark">
            {messages.map(([name, message]) => (
              <p key={name} id={`${name}-error`}>{message}</p>
            ))}
            {error && <p id="form-error">{error}</p>}
          </div>
        )}

        {/* Keeps focus in the field: a blur error would move the button before the click lands. */}
        <Button type="submit" disabled={isSubmitting} onMouseDown={(event) => event.preventDefault()}>
          {buttonText}
        </Button>
      </form>
    </div>

    {footerLinkTo && (
      <Link to={footerLinkTo} className="mt-4 py-2.5 text-center text-base text-ink-muted">
        {footerLinkText}
      </Link>
    )}
  </div>
);
