import { useEffect, useState } from "react";

import { TYPING_SELECTOR } from "@/features/tasks-management/constants/taskDrawer";
import { SHORTCUTS_HELP_KEY } from "@/features/tasks-management/constants/taskShortcuts";

/** `?` opens the shortcuts sheet. Ignored while typing or when another dialog is open. */
export function useTaskShortcuts() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== SHORTCUTS_HELP_KEY || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      setIsOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return { isOpen, setIsOpen };
}
