import { useEffect } from "react";

import { OpenTask } from "@/components/tasks/OpenTask";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TASK_DRAWER_PARAM, TYPING_SELECTOR } from "@/constants/tasks/taskDrawer";
import { useUrlParam } from "@/hooks/shared/useUrlParam";

// The panel on the right with the task of ?task= in the address. keys: the tasks of the list behind it, for J and K
export function TaskDrawer({ keys }) {
  const [openKey, setOpenKey] = useUrlParam(TASK_DRAWER_PARAM, "");

  useEffect(() => {
    if (!openKey) return;
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      const step = event.key === "j" ? 1 : event.key === "k" ? -1 : 0;
      const next = keys[keys.indexOf(openKey) + step];
      if (step !== 0 && next) setOpenKey(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys, openKey, setOpenKey]);

  const close = () => setOpenKey("");

  return (
    <Sheet open={Boolean(openKey)} onOpenChange={(open) => (open ? undefined : close())}>
      <SheetContent
        aria-describedby={undefined}
        // Escape inside a text field cancels the edit, not the drawer.
        onEscapeKeyDown={(event) => (event.target instanceof HTMLInputElement ? event.preventDefault() : undefined)}
        className="w-full gap-0 overflow-y-auto p-4 data-[side=right]:w-full data-[side=right]:sm:max-w-[720px] sm:p-6"
      >
        <SheetTitle className="sr-only">Task {openKey}</SheetTitle>
        {openKey ? <OpenTask idOrKey={openKey} isDrawer onDeleted={close} /> : null}
      </SheetContent>
    </Sheet>
  );
}
