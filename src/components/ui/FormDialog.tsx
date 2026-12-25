"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { buttonClass, controlClass } from "@/components/ui/styles";
import type { ActionResult } from "@/lib/courses/types";

const FieldErrors = createContext<Partial<Record<string, string>>>({});

interface FormDialogProps<Field extends string> {
  open: boolean;
  title: string;
  submitLabel: string;
  onSubmit: (input: Record<Field, string>) => Promise<ActionResult<Field>>;
  onClose: () => void;
  /** An extra button on the left, such as Delete. */
  extraAction?: ReactNode;
  children: ReactNode;
}

/**
 * A form in a dialog. The fields keep what was typed when saving fails, and the
 * dialog closes when it succeeds. Field names must match the keys of `Field`.
 */
export function FormDialog<Field extends string>({
  open,
  title,
  submitLabel,
  onSubmit,
  onClose,
  extraAction,
  children,
}: FormDialogProps<Field>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [failed, setFailed] = useState<{
    error?: string;
    fieldErrors?: Partial<Record<string, string>>;
  }>({});
  const [pending, startTransition] = useTransition();

  // Moves focus to the first field that was rejected.
  useEffect(() => {
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [failed]);

  function close() {
    setFailed({});
    onClose();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = Object.fromEntries(
      new FormData(event.currentTarget),
    ) as Record<Field, string>;
    startTransition(async () => {
      const result = await onSubmit(input);
      if (result.ok) close();
      else setFailed(result);
    });
  }

  return (
    <Modal open={open} title={title} onClose={close}>
      <form ref={formRef} onSubmit={submit} className="mt-4 space-y-4">
        <FieldErrors value={failed.fieldErrors ?? {}}>{children}</FieldErrors>
        <ErrorMessage message={failed.error} />
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          {extraAction && <div className="mr-auto">{extraAction}</div>}
          <button
            type="button"
            onClick={close}
            className={buttonClass.outline}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className={buttonClass.teal}
          >
            {pending ? "Saving…" : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
}

function FieldFrame({
  name,
  label,
  hint,
  required,
  children,
}: FieldProps & { required?: boolean; children: ReactNode }) {
  const error = useContext(FieldErrors)[name];
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
        {required && (
          <span aria-hidden="true" className="text-red-500">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {(error || hint) && (
        <p
          id={`${name}-note`}
          className={`mt-1.5 text-sm ${error ? "text-red-700" : "text-slate-500"}`}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

function useControlProps({ name, hint }: FieldProps) {
  const error = useContext(FieldErrors)[name];
  return {
    id: name,
    name,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? `${name}-note` : undefined,
  };
}

export function TextField({
  name,
  label,
  hint,
  ...input
}: FieldProps & ComponentProps<"input">) {
  const control = useControlProps({ name, label, hint });
  return (
    <FieldFrame {...{ name, label, hint }} required={input.required}>
      <input {...control} {...input} className={`${controlClass} h-11`} />
    </FieldFrame>
  );
}

export function TextAreaField({
  name,
  label,
  hint,
  ...textarea
}: FieldProps & ComponentProps<"textarea">) {
  const control = useControlProps({ name, label, hint });
  return (
    <FieldFrame {...{ name, label, hint }} required={textarea.required}>
      <textarea
        rows={4}
        {...control}
        {...textarea}
        className={`${controlClass} py-2.5`}
      />
    </FieldFrame>
  );
}

export function SelectField({
  name,
  label,
  hint,
  ...select
}: FieldProps &
  Pick<
    ComponentProps<typeof Select>,
    "options" | "defaultValue" | "placeholder" | "required"
  >) {
  const control = useControlProps({ name, label, hint });
  return (
    <FieldFrame {...{ name, label, hint }} required={select.required}>
      <Select {...control} {...select} />
    </FieldFrame>
  );
}
