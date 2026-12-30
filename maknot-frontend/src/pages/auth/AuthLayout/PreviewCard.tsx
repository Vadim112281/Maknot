export type PreviewCardProps = {
  time: string;
  duration?: string;
  title: string;
  name: string;
  isCurrent?: boolean;
};

export const PreviewCard = ({time, duration, title, name, isCurrent}: PreviewCardProps) => (
  <div className={`glass flex h-17 w-88 max-w-full items-center gap-3.5 rounded-3xl px-4 first:w-80 first:opacity-60 last:w-82 last:opacity-80${isCurrent ? ' w-88! opacity-100!' : ''}`}>
    <span className={`h-10 w-1 rounded-full ${isCurrent ? 'bg-ink' : 'bg-ink-muted/50'}`} />

    <div className="flex w-16 flex-col">
      <span className="text-2xl leading-tight font-bold tabular-nums">{time}</span>
      {duration && <span className="text-sm text-ink-muted">{duration}</span>}
    </div>

    <div className="flex flex-col">
      <span className="text-base leading-snug font-semibold">{title}</span>
      <span className="text-base text-ink-muted">{name}</span>
    </div>
  </div>
);
