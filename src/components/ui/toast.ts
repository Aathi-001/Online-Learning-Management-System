import type { FailedAction } from "@/lib/courses/types";

export interface Toast {
  id: number;
  kind: "success" | "error";
  message: string;
}

interface ToastState {
  toasts: Toast[];
  /**
   * Where the toasts are drawn: the open dialog, or else the page. While a
   * dialog is open, nothing outside it can be clicked or read out.
   */
  host: Element | null;
}

const MAX_TOASTS = 3;
const NO_TOASTS: ToastState = { toasts: [], host: null };

let state = NO_TOASTS;
let lastId = 0;
const listeners = new Set<() => void>();

function update(toasts: Toast[]) {
  const host = document.querySelector("dialog:modal") ?? document.body;
  state = { toasts, host };
  listeners.forEach((listener) => listener());
}

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => state,
  getServerSnapshot: () => NO_TOASTS,
};

export function showToast(kind: Toast["kind"], message: string) {
  lastId += 1;
  // An error is out of date once a new try has worked.
  const others =
    kind === "success"
      ? state.toasts.filter((toast) => toast.kind !== "error")
      : state.toasts;
  update([...others, { id: lastId, kind, message }].slice(-MAX_TOASTS));
}

export function dismissToast(id: number) {
  update(state.toasts.filter((toast) => toast.id !== id));
}

/** Call this after a dialog opened or closed, so that the toasts move along. */
export function moveToasts() {
  if (state.toasts.length > 0) update(state.toasts);
}

/**
 * Runs an action that saves something, and shows a toast with how it went. It
 * also catches a lost connection, and returns that as a failed action.
 */
export async function runAction<
  Result extends { ok: true } | FailedAction<string>,
>(
  action: () => Promise<Result>,
  successMessage: string,
): Promise<Result | FailedAction> {
  let result: Result | FailedAction;
  try {
    result = await action();
  } catch (error) {
    console.error("Action failed:", error);
    result = {
      ok: false,
      error:
        "The server couldn't be reached. Check your connection and try again.",
    };
  }
  if (result.ok) showToast("success", successMessage);
  else {
    showToast("error", result.error ?? "Not saved. Check the marked fields.");
  }
  return result;
}
