import { TASK_SHORTCUTS } from "@/features/tasks-management/constants/taskShortcuts";
import { useTaskShortcuts } from "@/features/tasks-management/hooks/useTaskShortcuts";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/ui/dialog";

/** Mounted once in the team layout; opens with `?`. */
export function TaskShortcutsSheet() {
  const { isOpen, setIsOpen } = useTaskShortcuts();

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
                  <kbd key={key} className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs">{key}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
