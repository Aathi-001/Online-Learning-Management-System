"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { register, signIn, type AuthFormState } from "@/lib/auth/actions";
import { MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/auth/form-options";
import type { UserRole } from "@/types/lms";

/** The emails are only examples. Signing in fails if the account has another role. */
const ROLE_OPTIONS: { role: UserRole; label: string; email: string }[] = [
  { role: "student", label: "Student", email: "student@gmail.com" },
  { role: "admin", label: "Admin", email: "admin@gmail.com" },
];

const BUTTON_COLORS = {
  blue: "bg-accent shadow-accent/25 hover:bg-accent-strong disabled:bg-accent-strong",
  teal: "bg-teal-brand shadow-teal-brand/25 hover:bg-teal-brand-strong disabled:bg-teal-brand-strong",
};

// 16px text on small screens stops iOS from zooming in on focus.
const controlClass =
  "mt-2 block h-11.5 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-800 placeholder:text-slate-400 user-invalid:border-red-700 aria-invalid:border-red-700 sm:text-sm";
const labelClass = "block text-sm font-medium text-slate-700";

/** Hidden from screen readers, which already announce a field as required. */
function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-red-500">
      {" "}
      *
    </span>
  );
}

interface FieldProps extends ComponentProps<"input"> {
  id: string;
  label: string;
  error?: string;
}

function Field({ id, label, error, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        <RequiredMark />
      </label>
      <input
        id={id}
        name={id}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error && `${id}-error`}
        className={controlClass}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function SubmitButton({
  color,
  pending,
  children,
}: {
  color: keyof typeof BUTTON_COLORS;
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={`min-h-12 w-full rounded-xl px-4 text-sm font-semibold text-white shadow-lg disabled:cursor-wait ${BUTTON_COLORS[color]}`}
    >
      {children}
    </button>
  );
}

function FormError({ message }: { message?: string }) {
  return (
    <div role="alert" className="empty:hidden">
      {message && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {message}
        </p>
      )}
    </div>
  );
}

/** Moves focus to the first field that the server rejected. */
function useFocusOnError(state: AuthFormState) {
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state.fieldErrors) return;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [state]);
  return formRef;
}

function RoleCard({
  option,
  selected,
  onSelect,
}: {
  option: (typeof ROLE_OPTIONS)[number];
  selected: boolean;
  onSelect: () => void;
}) {
  const isAdmin = option.role === "admin";
  const selectedClass = isAdmin
    ? "border-teal-brand bg-teal-brand-soft ring-2 ring-teal-brand/15"
    : "border-accent bg-accent-soft ring-2 ring-accent/15";

  return (
    <label
      className={`relative block min-h-16 cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-xs has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent ${
        selected ? selectedClass : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <input
        type="radio"
        // Not part of the form: React resets the form's fields after each
        // attempt, which would switch the role back to Student.
        form=""
        name="role-tab"
        value={option.role}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        className={`block leading-5 font-semibold uppercase ${isAdmin ? "text-slate-500" : "text-accent"}`}
      >
        {option.label}
      </span>
      <span
        className={`block leading-5 break-words ${isAdmin ? "text-slate-500" : "text-slate-700"}`}
      >
        {option.email}
      </span>
      {selected && (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`absolute top-3 right-3 size-4 ${isAdmin ? "text-teal-brand" : "text-accent"}`}
        >
          <circle cx="8" cy="8" r="8" fill="currentColor" />
          <path
            d="m5.500 8.300 1.700 1.700 3.300-4"
            fill="none"
            stroke="#fff"
            strokeWidth="1.300"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </label>
  );
}

/** `next` is where to go after signing in, instead of the role's home page. */
export function SignInForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signIn, {});
  const formRef = useFocusOnError(state);
  const [selected, setSelected] = useState(ROLE_OPTIONS[0]);
  // Controlled, so that a failed sign-in keeps what the user typed.
  const [email, setEmail] = useState("");

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <input type="hidden" name="role" value={selected.role} />
      <fieldset>
        <legend className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Select active role
        </legend>
        <div className="mt-2 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
          {ROLE_OPTIONS.map((option) => (
            <RoleCard
              key={option.role}
              option={option}
              selected={option === selected}
              onSelect={() => setSelected(option)}
            />
          ))}
        </div>
      </fieldset>
      <Field
        id="email"
        label="Email Address"
        type="email"
        placeholder={selected.email}
        autoComplete="username"
        spellCheck={false}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={state.fieldErrors?.email}
      />
      <Field
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={state.fieldErrors?.password}
      />
      <FormError message={state.error} />
      <SubmitButton
        color={selected.role === "admin" ? "teal" : "blue"}
        pending={pending}
      >
        {pending ? "Signing in…" : `Sign In as ${selected.label}`}
      </SubmitButton>
    </form>
  );
}

/** `tracks` holds the names of the learning tracks to choose from. */
export function RegisterForm({ tracks }: { tracks: string[] }) {
  const [state, formAction, pending] = useActionState(register, {});
  const formRef = useFocusOnError(state);

  if (state.confirmationSentTo) {
    return (
      <div
        role="status"
        className="rounded-xl bg-teal-brand-soft p-4 text-sm leading-6"
      >
        <p className="font-semibold text-slate-900">Check your email</p>
        <p className="mt-1 break-words">
          Open the confirmation link we sent to {state.confirmationSentTo} to
          activate your account.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <Field
        id="name"
        label="Full Name"
        placeholder="e.g., Aathi Lakshmi"
        autoComplete="name"
        maxLength={MAX_NAME_LENGTH}
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />
      <Field
        id="email"
        label="Email Address"
        type="email"
        placeholder="student@example.com"
        autoComplete="username"
        spellCheck={false}
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Field
        id="password"
        label="Password"
        type="password"
        placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        error={state.fieldErrors?.password}
      />
      {tracks.length > 0 && (
        <div>
          <label htmlFor="track" className={labelClass}>
            Learning Track
            <RequiredMark />
          </label>
          <select
            // Applies the saved choice again after React resets the form.
            key={state.values?.track}
            id="track"
            name="track"
            required
            defaultValue={state.values?.track}
            aria-invalid={Boolean(state.fieldErrors?.track)}
            aria-describedby={state.fieldErrors?.track && "track-error"}
            className={controlClass}
          >
            {tracks.map((track) => (
              <option key={track}>{track}</option>
            ))}
          </select>
          {state.fieldErrors?.track && (
            <p id="track-error" className="mt-1.5 text-sm text-red-700">
              {state.fieldErrors.track}
            </p>
          )}
        </div>
      )}
      <FormError message={state.error} />
      <SubmitButton color="teal" pending={pending}>
        {pending ? "Creating account…" : "Create Free Student Account"}
      </SubmitButton>
    </form>
  );
}
