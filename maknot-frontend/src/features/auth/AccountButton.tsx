import {useRef, useState, type MouseEvent} from 'react';

import {logout} from '@/features/auth/api';
import {getSession} from '@/shared/auth/session';

export const AccountButton = () => {
  // TODO: In future we need to use modals from library
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, setIsPending] = useState(false);
  const user = getSession()?.user;

  // The dialog is in the top layer, so it is placed under the button by hand.
  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const {bottom, right} = event.currentTarget.getBoundingClientRect();
    dialog.style.top = `${bottom + 8}px`;
    dialog.style.right = `${document.documentElement.clientWidth - right}px`;
    dialog.showModal();
    // Otherwise the first button (logout) gets the focus and looks highlighted.
    dialog.focus();
  };

  const handleLogout = () => {
    setIsPending(true);
    void logout();
  };

  return (
    <>
      <button
        type="button"
        aria-label="Акаунт"
        onClick={handleOpen}
        className="glass flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5.5 fill-none stroke-current stroke-2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20c1.2-4 4-6 7.5-6s6.3 2 7.5 6" strokeLinecap="round" />
        </svg>
      </button>

      {/* Only the backdrop has the dialog itself as the click target: the content covers the whole menu. */}
      <dialog
        ref={dialogRef}
        aria-label="Акаунт"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="glass fixed bottom-auto left-auto m-0 w-64 origin-top-right scale-95 rounded-3xl bg-page-middle/80 text-ink opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] open:scale-100 open:opacity-100 open:duration-180 outline-none starting:open:scale-95 starting:open:opacity-0 motion-reduce:scale-100!"
      >
        <div className="divide-y divide-white/12">
          <div className="px-4 py-3.5 wrap-anywhere">
            <p className="font-semibold">{user?.fullName}</p>
            <p className="text-sm text-ink-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className="w-full rounded-b-3xl px-4 py-3.5 text-left text-danger-on-dark focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:opacity-50"
          >
            Вийти
          </button>
        </div>
      </dialog>
    </>
  );
};
