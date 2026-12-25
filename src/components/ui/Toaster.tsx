"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  dismissToast,
  toastStore,
  type Toast,
} from "@/components/ui/toast";

/** How long a toast stays, in milliseconds. */
const DURATION = { success: 5000, error: 8000 };

/** The newest toast that was read out. A toast that moves isn't read again. */
let lastAnnounced = 0;

/** Has screen readers read a message, without moving focus. */
function announce(id: number, message: string) {
  if (id <= lastAnnounced) return;
  lastAnnounced = id;
  const target: Element & { ariaNotify?: (message: string) => void } =
    document.querySelector("dialog:modal") ?? document.documentElement;
  target.ariaNotify?.(message);
}

/** Older browsers read a new element with this role instead. */
function statusRole() {
  return "ariaNotify" in Element.prototype ? undefined : "status";
}

/** Shows the toasts of the whole app. The root layout renders it once. */
export function Toaster() {
  const { toasts, host } = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getServerSnapshot,
  );
  if (!host || toasts.length === 0) return null;
  return createPortal(<ToastRegion toasts={toasts} />, host);
}

function ToastRegion({ toasts }: { toasts: Toast[] }) {
  const ref = useRef<HTMLDivElement>(null);
  /** What had focus before a toast got it. */
  const cameFrom = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  // A popover is drawn above everything else, also above an open dialog.
  useEffect(() => {
    ref.current?.showPopover();
  }, []);

  function onFocus({ relatedTarget }: FocusEvent) {
    setFocused(true);
    if (
      relatedTarget instanceof HTMLElement &&
      !ref.current?.contains(relatedTarget)
    ) {
      cameFrom.current = relatedTarget;
    }
  }

  function onBlur({ relatedTarget }: FocusEvent) {
    if (!ref.current?.contains(relatedTarget)) setFocused(false);
  }

  /** Closes a toast by hand. Focus goes to another toast, or back. */
  function close(id: number, button: HTMLButtonElement) {
    if (document.activeElement === button) {
      const buttons = [...(ref.current?.querySelectorAll("button") ?? [])];
      const other = buttons.filter((item) => item !== button).at(-1);
      (other ?? cameFrom.current)?.focus();
    }
    // The toast that got focus may be gone before a blur event arrives.
    setFocused(ref.current?.contains(document.activeElement) ?? false);
    dismissToast(id);
  }

  return (
    <div
      ref={ref}
      popover="manual"
      role="region"
      aria-label="Notifications"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={onFocus}
      onBlur={onBlur}
      className="fixed inset-x-4 top-4 bottom-auto m-0 max-h-[calc(100dvh-2rem)] w-auto space-y-3 overflow-y-auto bg-transparent p-1 text-slate-700 sm:top-auto sm:right-6 sm:bottom-6 sm:left-auto sm:w-96"
    >
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          paused={hovered || focused}
          onClose={(button) => close(toast.id, button)}
        />
      ))}
    </div>
  );
}

function ToastCard({
  toast: { id, kind, message },
  paused,
  onClose,
}: {
  toast: Toast;
  paused: boolean;
  onClose: (button: HTMLButtonElement) => void;
}) {
  const success = kind === "success";

  useEffect(() => {
    if (success) announce(id, message);
  }, [id, message, success]);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismissToast(id), DURATION[kind]);
    return () => clearTimeout(timer);
  }, [id, kind, paused]);

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border bg-white py-2 pr-2 pl-4 shadow-lg transition duration-200 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0 ${
        success ? "border-teal-brand/30" : "border-red-300"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className={`mt-2.5 size-5 shrink-0 ${success ? "text-teal-brand" : "text-red-700"}`}
      >
        <circle cx="10" cy="10" r="10" fill="currentColor" />
        <path
          d={success ? "m6 10.500 2.750 2.750L14 7.500" : "M10 5.500v5M10 14v.01"}
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {/* Errors are also shown in the page or dialog, and read out from there. */}
      <p
        role={success ? statusRole() : undefined}
        className="min-w-0 flex-1 py-2 text-sm leading-6 font-medium [overflow-wrap:anywhere] text-slate-900"
      >
        {message}
      </p>
      <button
        type="button"
        aria-label="Close notification"
        onClick={(event) => onClose(event.currentTarget)}
        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
          <path
            d="m3 3 10 10M13 3 3 13"
            stroke="currentColor"
            strokeWidth="1.750"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
