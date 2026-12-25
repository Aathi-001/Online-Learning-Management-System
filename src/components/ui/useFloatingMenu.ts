import { useLayoutEffect, useRef } from "react";

/** In pixels. */
const MAX_MENU_HEIGHT = 288;
const GAP = 6;
const SCREEN_MARGIN = 8;

/** Which edge of the button the menu lines up with. */
type Align = "start" | "end";

/** Puts the menu below its button, or above it when there is more room. */
function placeMenu(trigger: HTMLElement, menu: HTMLElement, align: Align) {
  const button = trigger.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const below = clientHeight - button.bottom - GAP - SCREEN_MARGIN;
  const above = button.top - GAP - SCREEN_MARGIN;
  const wanted = Math.min(MAX_MENU_HEIGHT, menu.scrollHeight + 2);
  const opensUp = wanted > below && above > below;

  menu.style.minWidth = `${button.width}px`;
  menu.style.maxHeight = `${Math.min(MAX_MENU_HEIGHT, Math.max(0, opensUp ? above : below))}px`;
  menu.style.top = `${opensUp ? button.top - GAP - menu.offsetHeight : button.bottom + GAP}px`;
  const left =
    align === "start" ? button.left : button.right - menu.offsetWidth;
  menu.style.left = `${Math.max(
    SCREEN_MARGIN,
    Math.min(left, clientWidth - menu.offsetWidth - SCREEN_MARGIN),
  )}px`;
}

/**
 * Shows a menu at its button while `open` is true, and calls `onClose` on a
 * press anywhere else. The menu needs `popover="manual"` and `floatingMenuClass`,
 * and should only be rendered while it is open.
 *
 * As a popover, it isn't cut off by dialogs and cards. It is placed with
 * JavaScript, so that it stays at its button in every browser.
 */
export function useFloatingMenu<
  Trigger extends HTMLElement,
  Menu extends HTMLElement,
>(open: boolean, onClose: () => void, align: Align = "start") {
  const triggerRef = useRef<Trigger>(null);
  const menuRef = useRef<Menu>(null);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!open || !trigger || !menu) return;

    // Browsers without popovers show the menu as a normal fixed element.
    menu.showPopover?.();
    const place = () => placeMenu(trigger, menu, align);
    place();

    const closeOutside = ({ target }: PointerEvent) => {
      if (!trigger.contains(target as Node) && !menu.contains(target as Node)) {
        onCloseRef.current();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    // Also hears a dialog scroll, which doesn't bubble.
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, align]);

  return { triggerRef, menuRef };
}

export const floatingMenuClass =
  "fixed inset-auto z-50 m-0 max-w-[min(24rem,calc(100vw-1rem))] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-1.5 text-left text-base text-slate-700 shadow-lg transition-opacity duration-150 motion-reduce:transition-none sm:text-sm starting:opacity-0";
