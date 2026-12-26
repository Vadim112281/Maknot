import type {ComponentProps} from 'react';

// Override a base utility with the `!` suffix (`px-3!`): class order alone does not decide.
export const Input = ({className = '', ...props}: ComponentProps<'input'>) => (
  <input
    className={`h-13.5 w-full bg-transparent aria-[invalid=true]:bg-danger-field px-4 text-base placeholder:text-ink-placeholder focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-inverse in-data-dark-page:focus-visible:outline-white ${className}`}
    {...props}
  />
);
