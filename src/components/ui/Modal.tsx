"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { moveToasts } from "@/components/ui/toast";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A native modal dialog. The browser handles focus and the Escape key. Focus
 * starts on the element marked with `data-autofocus`.
 */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
    moveToasts();
  }, [open]);

  // For a page that is left while its dialog is open.
  useEffect(() => moveToasts, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // The event also fires, a moment later, when `open` closed the dialog. By
      // then the parent may have opened another one, so it must not hear of it.
      onClose={open ? onClose : undefined}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-700 shadow-xl backdrop:bg-slate-900/50 sm:p-7"
    >
      {open && (
        <>
          <div className="flex items-start justify-between gap-4">
            <h1
              id={titleId}
              className="min-w-0 text-xl font-bold break-words text-slate-900"
            >
              {title}
            </h1>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path
                  d="m3 3 10 10M13 3 3 13"
                  stroke="currentColor"
                  strokeWidth="1.750"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
