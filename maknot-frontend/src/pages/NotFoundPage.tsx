import {MessageCard} from '@/shared/ui/MessageCard/MessageCard';

export function NotFoundPage() {
  return (
    <MessageCard withHomeLink>
      <h1 className="text-3xl leading-tight font-bold tracking-tight">Сторінку не знайдено</h1>
      <p className="text-ink-muted">Перевірте адресу або поверніться на головну.</p>
    </MessageCard>
  );
}
