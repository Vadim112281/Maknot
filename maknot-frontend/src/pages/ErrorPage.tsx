import {MessageCard} from '@/shared/ui/MessageCard/MessageCard';

export function ErrorPage() {
  return (
    <MessageCard withHomeLink>
      <h1 className="text-3xl leading-tight font-bold tracking-tight">Щось пішло не так</h1>
      <p className="text-ink-muted">Спробуйте повернутися на головну.</p>
    </MessageCard>
  );
}
