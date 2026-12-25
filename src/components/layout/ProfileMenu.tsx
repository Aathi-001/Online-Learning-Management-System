"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { buttonClass } from "@/components/ui/styles";
import { signOut } from "@/lib/auth/actions";
import type { UserRole } from "@/types/lms";

const ROLE_STYLES: Record<
  UserRole,
  { label: string; pill: string; avatar: string }
> = {
  admin: {
    label: "Admin",
    pill: "bg-teal-brand-soft text-teal-brand-strong",
    avatar: "bg-teal-brand hover:bg-teal-brand-strong",
  },
  student: {
    label: "Student",
    pill: "bg-accent-soft text-accent-strong",
    avatar: "bg-accent hover:bg-accent-strong",
  },
};

interface ProfileMenuProps {
  name: string;
  email: string;
  role: UserRole;
}

/** Who is signed in. Only the round button asks whether to sign out. */
export function ProfileMenu({ name, email, role }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const { label, pill, avatar } = ROLE_STYLES[role];

  return (
    <>
      <div className="flex min-w-0 cursor-default items-center gap-3 text-right">
        <span className="min-w-0 sm:max-w-72">
          <span className="block truncate text-sm leading-5 font-bold text-slate-900">
            {name}
          </span>
          <span className="block truncate text-xs leading-4 text-slate-500">
            {email}
          </span>
        </span>
        {/* On phones there is only room for the name and email. */}
        <span
          className={`hidden shrink-0 rounded-full px-2 py-0.5 text-xs font-medium sm:block ${pill}`}
        >
          {label}
        </span>
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${avatar}`}
        >
          {[...name][0]?.toUpperCase()}
        </button>
      </div>

      <Modal open={open} title="Sign out" onClose={() => setOpen(false)}>
        <p className="mt-2 leading-6">Are you sure you want to sign out?</p>
        <p className="mt-1 text-sm leading-6 break-words text-slate-500">
          You&apos;re signed in as {email}.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            data-autofocus
            onClick={() => setOpen(false)}
            className={buttonClass.outline}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(() => signOut())}
            className={buttonClass.blue}
          >
            {pending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </Modal>
    </>
  );
}
