import type {ReactNode} from 'react';

export const FieldGroup = ({children}: {children: ReactNode}) => (
  <div className="divide-y divide-white/12 overflow-hidden rounded-2xl border border-white/12 bg-white/7 *:first:rounded-t-2xl *:last:rounded-b-2xl">
    {children}
  </div>
);
