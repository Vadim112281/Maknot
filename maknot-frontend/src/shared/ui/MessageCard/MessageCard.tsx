import type {ReactNode} from 'react';

type MessageCardProps = {
  children: ReactNode;
  withHomeLink?: boolean;
};

export const MessageCard = ({children, withHomeLink}: MessageCardProps) => (
  <div className="flex min-h-svh flex-col justify-center bg-linear-to-b from-page via-page-middle via-55% to-page-end px-4 py-7 font-auth text-ink">
    <div className="glass mx-auto flex w-full max-w-sm flex-col gap-3 rounded-4xl px-5.5 py-7 text-center">
      {children}
      {/* A full load, not a router link: it also recovers the app after a crash. */}
      {withHomeLink && (
        <a href="/" className="mt-2 flex h-13 items-center justify-center rounded-full bg-ink px-4 font-semibold text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-transform duration-150 ease-out active:scale-97 motion-reduce:transition-none motion-reduce:active:scale-100">
          На головну
        </a>
      )}
    </div>
  </div>
);
