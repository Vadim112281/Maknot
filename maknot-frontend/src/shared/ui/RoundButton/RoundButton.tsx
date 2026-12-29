import type {ComponentProps} from 'react';

export const RoundButton = ({className = '', ...props}: ComponentProps<'button'>) => (
  <button
    type="button"
    className={`glass size-11 shrink-0 rounded-full text-2xl transition-transform duration-150 ease-out active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 ${className}`}
    {...props}
  />
);
