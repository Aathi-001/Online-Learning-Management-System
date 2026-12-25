"use client";

import { useState, useTransition, type ReactNode } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Modal } from "@/components/ui/Modal";
import { buttonClass } from "@/components/ui/styles";
import type { ActionResult } from "@/lib/courses/types";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => Promise<ActionResult>;
  onClose: () => void;
  children: ReactNode;
}

/** Asks before something is deleted for good. */
export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function close() {
    setError(undefined);
    onClose();
  }

  function confirm() {
    startTransition(async () => {
      const result = await onConfirm();
      if (result.ok) close();
      else setError(result.error);
    });
  }

  return (
    <Modal open={open} title={title} onClose={close}>
      <div className="mt-2 mb-5 text-sm leading-6 break-words">{children}</div>
      <ErrorMessage message={error} />
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          data-autofocus
          onClick={close}
          className={buttonClass.outline}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={confirm}
          className={buttonClass.red}
        >
          {pending ? "Deleting…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
