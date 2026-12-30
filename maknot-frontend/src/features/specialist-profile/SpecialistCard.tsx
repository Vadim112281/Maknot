import {type ReactNode} from 'react';

import {Avatar} from '@/shared/ui/Avatar/Avatar';

type SpecialistCardProps = {fullName: string; subtitle?: string | null; children: ReactNode};

export const SpecialistCard = ({fullName, subtitle, children}: SpecialistCardProps) => (
  <div className="flex flex-col gap-4">
    <div className="flex items-center gap-3.5">
      <Avatar fullName={fullName} className="size-16 text-2xl" />
      <div className="min-w-0 wrap-anywhere">
        <p className="text-xl leading-tight font-bold">{fullName}</p>
        {subtitle && <p className="text-ink-muted">{subtitle}</p>}
      </div>
    </div>
    {children}
  </div>
);
