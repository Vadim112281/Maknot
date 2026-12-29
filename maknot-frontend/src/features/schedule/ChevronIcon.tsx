// An SVG, not the ‹ › characters: a font places those off the centre of a round button.
export const ChevronIcon = ({className = ''}: {className?: string}) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`mx-auto size-5 ${className}`}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
