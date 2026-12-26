import type {ComponentProps} from 'react';

// Override a base utility with the `!` suffix (`bg-transparent!`): class order alone does not decide.
export const Button = ({className = '', ...props}: ComponentProps<'button'>) => (
  <button
    className={`h-13 rounded-full bg-ink px-4 text-base font-semibold text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse in-data-dark-page:focus-visible:outline-white transition-transform duration-150 ease-out active:scale-97 disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 ${className}`}
    {...props}
  />
);
