"use client";

import Link from "next/link";
import {
  useId,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  floatingMenuClass,
  useFloatingMenu,
} from "@/components/ui/useFloatingMenu";

const ICONS = {
  view: "M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  lessons: "M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01",
  quiz: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM6.3 6.3a1.75 1.75 0 1 1 2.5 1.6c-.5.25-.8.5-.8 1.1M8 11.2h.01",
  edit: "M10.5 3 13 5.5 5.5 13H3v-2.5L10.5 3Z",
  publish: "M8 10.5v-8M4.8 5.5 8 2.3l3.2 3.2M2.5 10.5v3h11v-3",
  unpublish: "M8 2.5v8M4.8 7.3 8 10.5l3.2-3.2M2.5 10.5v3h11v-3",
  up: "M8 13V3M3.5 7.5 8 3l4.5 4.5",
  down: "M8 3v10M3.5 8.5 8 13l4.5-4.5",
  delete:
    "M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9M6.7 7v4M9.3 7v4",
};

export interface ActionItem {
  label: string;
  icon: keyof typeof ICONS;
  /** Give either a page to open or something to do. */
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
  /** Red, for deleting. */
  danger?: boolean;
}

interface ActionMenuProps {
  /** Names the button for screen readers, such as "Actions for Lesson 1". */
  label: string;
  items: ActionItem[];
}

/** The ⋮ button of a table row, with all actions of that row. */
export function ActionMenu({ label, items }: ActionMenuProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const { triggerRef, menuRef } = useFloatingMenu<
    HTMLButtonElement,
    HTMLDivElement
  >(open, () => setOpen(false), "end");

  function menuItems() {
    return [
      ...(menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"])',
      ) ?? []),
    ];
  }

  function closeToButton() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerClick(event: MouseEvent) {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    // Safari doesn't focus a button that is clicked.
    triggerRef.current?.focus();
    // Only the keyboard goes straight into the menu. It clicks with detail 0.
    if (event.detail === 0) requestAnimationFrame(() => menuItems()[0]?.focus());
  }

  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (!open) {
      if (key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => menuItems()[0]?.focus());
      }
      return;
    }
    if (key === "Escape") {
      event.preventDefault();
      closeToButton();
    } else if (key === "Tab") {
      // Continues from the button, because the menu disappears.
      triggerRef.current?.focus();
      setOpen(false);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      const elements = menuItems();
      const current = elements.indexOf(document.activeElement as HTMLElement);
      const last = elements.length - 1;
      const next =
        key === "Home"
          ? 0
          : key === "End"
            ? last
            : key === "ArrowDown"
              ? current === last
                ? 0
                : current + 1
              : current <= 0
                ? last
                : current - 1;
      elements[next]?.focus();
    }
  }

  return (
    <div
      className="inline-block"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        // Empty when the page loses focus or a disabled item is pressed.
        const target = event.relatedTarget;
        if (target && !event.currentTarget.contains(target)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={handleTriggerClick}
        className="flex size-10 items-center justify-center rounded-lg border border-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900 aria-expanded:border-slate-200 aria-expanded:bg-slate-100 aria-expanded:text-slate-900"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="size-5"
        >
          <circle cx="8" cy="3" r="1.4" />
          <circle cx="8" cy="8" r="1.4" />
          <circle cx="8" cy="13" r="1.4" />
        </svg>
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          popover="manual"
          className={floatingMenuClass}
        >
          {items.map(({ label, icon, href, onSelect, disabled, danger }) => {
            const itemProps = {
              role: "menuitem",
              tabIndex: -1,
              // Hovering and the arrow keys mark the same item.
              onPointerMove: (event: MouseEvent<HTMLElement>) => {
                if (!disabled) event.currentTarget.focus({ preventScroll: true });
              },
              className: `flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left font-medium whitespace-nowrap outline-none focus:outline-none aria-disabled:opacity-40 ${
                danger ? "text-red-700 focus:bg-red-50" : "focus:bg-highlight"
              }`,
            };
            const content = (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-4 shrink-0 ${danger ? "" : "text-slate-500"}`}
                >
                  <path d={ICONS[icon]} />
                </svg>
                {label}
              </>
            );
            return href ? (
              <Link
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                {...itemProps}
              >
                {content}
              </Link>
            ) : (
              <button
                key={label}
                type="button"
                aria-disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  // Before the action, so that a dialog returns focus here.
                  closeToButton();
                  onSelect?.();
                }}
                {...itemProps}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
