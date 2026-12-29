import {type ReactNode} from 'react';

const getInitials = (fullName: string) =>
  fullName.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

type SpecialistCardProps = {fullName: string; subtitle?: string | null; children: ReactNode};

export const SpecialistCard = ({fullName, subtitle, children}: SpecialistCardProps) => (
  <div className="flex flex-col gap-4">
    <div className="flex items-center gap-3.5">
      <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-ink text-2xl font-bold text-ink-inverse">
        {getInitials(fullName)}
      </span>
      <div className="min-w-0 wrap-anywhere">
        <p className="text-xl leading-tight font-bold">{fullName}</p>
        {subtitle && <p className="text-ink-muted">{subtitle}</p>}
      </div>
    </div>
    {children}
  </div>
);
