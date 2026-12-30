const getInitials = (fullName: string) =>
  fullName.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

// Size is set by the caller: `size-*` and `text-*` in className.
export const Avatar = ({fullName, className}: {fullName: string; className: string}) => (
  <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-bold text-ink-inverse ${className}`}>
    {getInitials(fullName)}
  </span>
);
