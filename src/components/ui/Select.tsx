"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { controlClass } from "@/components/ui/styles";
import {
  floatingMenuClass,
  useFloatingMenu,
} from "@/components/ui/useFloatingMenu";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  /** Pass this with `onChange` to keep the choice in the parent. */
  value?: string;
  /** The first choice, when the component keeps the choice itself. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Sends the choice along with the form. */
  name?: string;
  id?: string;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** For the width, margin and height, which must be included. */
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

/** Letters typed within this time are searched for as one word. */
const TYPING_PAUSE_MS = 600;

/**
 * The app's dropdown. It works like a native select: arrow keys, Home, End and
 * typing move through the options, Enter or Space chooses, and Escape closes.
 * Focus stays on the button.
 */
export function Select({
  options,
  value,
  defaultValue = "",
  onChange,
  name,
  id,
  placeholder = "Choose an option",
  required,
  disabled,
  className = "h-11",
  ...aria
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listId = `${triggerId}-list`;
  const optionId = (index: number) => `${triggerId}-option-${index}`;

  const typed = useRef({ text: "", at: 0 });

  const [ownValue, setOwnValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { triggerRef, menuRef } = useFloatingMenu<
    HTMLButtonElement,
    HTMLUListElement
  >(open, () => setOpen(false));

  // An option that no longer exists counts as no choice.
  const selectedIndex = options.findIndex(
    (option) => option.value === (value ?? ownValue),
  );
  const selected = options[selectedIndex];

  useEffect(() => {
    if (open) {
      menuRef.current?.children[activeIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [open, activeIndex, menuRef]);

  function openMenu() {
    setActiveIndex(Math.max(0, selectedIndex));
    setOpen(true);
    // Safari doesn't focus a button that is clicked.
    triggerRef.current?.focus();
  }

  function choose(index: number) {
    setOpen(false);
    const option = options[index];
    if (!option || index === selectedIndex) return;
    setOwnValue(option.value);
    onChange?.(option.value);
  }

  function findTyped(key: string) {
    const now = Date.now();
    const recent = now - typed.current.at < TYPING_PAUSE_MS;
    const text = (recent ? typed.current.text : "") + key.toLowerCase();
    typed.current = { text, at: now };
    const index = options.findIndex(({ label }) =>
      label.toLowerCase().startsWith(text),
    );
    if (index !== -1) setActiveIndex(index);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (key === "Tab") {
      setOpen(false);
      return;
    }
    if (key === "Escape") {
      // While the menu is open, Escape must not close the dialog around it.
      if (open) event.preventDefault();
      setOpen(false);
      return;
    }

    const isMove = ["ArrowDown", "ArrowUp", "Home", "End"].includes(key);
    const isChoice = key === "Enter" || key === " ";
    if (!isMove && !isChoice && key.length !== 1) return;
    event.preventDefault();

    if (!open) {
      openMenu();
      if (!isMove && !isChoice) findTyped(key);
      return;
    }
    const last = options.length - 1;
    if (isChoice) choose(activeIndex);
    else if (key === "ArrowDown") setActiveIndex(Math.min(last, activeIndex + 1));
    else if (key === "ArrowUp") setActiveIndex(Math.max(0, activeIndex - 1));
    else if (key === "Home") setActiveIndex(0);
    else if (key === "End") setActiveIndex(last);
    else findTyped(key);
  }

  return (
    <div className={className}>
      {name && <input type="hidden" name={name} value={selected?.value ?? ""} />}
      <button
        {...aria}
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open && options.length > 0 ? optionId(activeIndex) : undefined
        }
        aria-required={required}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        // Firefox clicks the button when the space bar is released.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        onBlur={() => setOpen(false)}
        className={`${controlClass} h-full text-left transition-colors hover:border-slate-400 disabled:opacity-60 aria-expanded:border-accent`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className={`truncate ${selected ? "" : "text-slate-500"}`}>
            {selected?.label ?? placeholder}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
              open ? "rotate-180 text-accent" : "text-slate-500"
            }`}
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </button>

      {open && (
        <ul
          ref={menuRef}
          id={listId}
          role="listbox"
          aria-label={aria["aria-label"]}
          aria-labelledby={aria["aria-label"] ? undefined : triggerId}
          popover="manual"
          // Keeps focus on the button.
          onMouseDown={(event) => event.preventDefault()}
          className={floatingMenuClass}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selectedIndex}
              onPointerMove={() => setActiveIndex(index)}
              onClick={() => choose(index)}
              className={`flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 ${
                index === activeIndex ? "bg-highlight" : ""
              } ${index === selectedIndex ? "font-semibold text-accent-strong" : ""}`}
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {option.label}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`size-4 shrink-0 text-accent ${index === selectedIndex ? "" : "invisible"}`}
              >
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
