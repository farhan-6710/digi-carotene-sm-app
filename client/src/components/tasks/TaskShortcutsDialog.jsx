import { useEffect, useState } from "react";

import { TASK_SHORTCUTS, SHORTCUTS_HELP_KEY } from "@/constants/tasks/taskShortcuts";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TYPING_SELECTOR } from "@/constants/tasks/taskDrawer";

// The list of keyboard shortcuts. It opens with `?` on every page
export function TaskShortcutsDialog() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== SHORTCUTS_HELP_KEY || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      setIsOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Shortcuts are ignored while you type in a field.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-2">
          {TASK_SHORTCUTS.map((shortcut) => (
            <li key={shortcut.description} className="flex items-center justify-between gap-3 text-sm">
              <span>
                {shortcut.description}
                <span className="ml-2 text-xs text-muted-foreground">{shortcut.scope}</span>
              </span>
              <span className="flex shrink-0 gap-1">
                {shortcut.keys.map((key) => (
                  <kbd key={key} className="rounded border border-border bg-muted px-1.5 py-0.5 text-xs">{key}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
