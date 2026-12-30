import { useEffect, useState } from "react";

import { OpenTask } from "@/components/tasks/open-task/OpenTask";
import { OpenTaskForm } from "@/components/tasks/open-task/OpenTaskForm";
import { TaskDrawerBar } from "@/components/tasks/open-task/TaskDrawerBar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DRAGGED_ROW_SELECTOR } from "@/constants/shared/sortableList";
import { TASK_DRAWER_PARAM } from "@/constants/tasks/taskDrawer";
import { TYPING_SELECTOR } from "@/constants/tasks/taskShortcuts";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { StandStillContext } from "@/lib/standStillContext";

// The panel on the right with the task of ?task= in the address. A form takes its place, and closing the form brings the
// task back. keys: the tasks of the list behind it, for J and K
export function TaskDrawer({ keys }) {
  const [openKey, setOpenKey] = useUrlParam(TASK_DRAWER_PARAM, "");
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (!openKey || form) return;
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      const step = event.key === "j" ? 1 : event.key === "k" ? -1 : 0;
      const place = keys.indexOf(openKey);
      const next = keys[place + step];
      // A subtask has no place in the list
      if (place >= 0 && step !== 0 && next) setOpenKey(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys, openKey, setOpenKey, form]);

  if (form) return <OpenTaskForm form={form} onClose={() => setForm(null)} />;

  return (
    <Sheet open={Boolean(openKey)} onOpenChange={(open) => (open ? undefined : setOpenKey(""))}>
      <SheetContent
        aria-describedby={undefined}
        // The drawer itself gets the focus, not its first button
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          event.currentTarget.focus();
        }}
        // Escape in a field cancels what is typed there, and while a row is moved it cancels the move, not the drawer
        onEscapeKeyDown={(event) => {
          const isMovingRow = document.querySelector(DRAGGED_ROW_SELECTOR) !== null;
          if (isMovingRow || event.target.closest("input, textarea")) event.preventDefault();
        }}
        className="data-[side=right]:sm:max-w-[720px]"
      >
        <SheetTitle className="sr-only">Task {openKey}</SheetTitle>
        {openKey ? (
          <>
            <TaskDrawerBar openKey={openKey} keys={keys} onOpen={setOpenKey} />
            {/* key: another task starts at its top */}
            <div key={openKey} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
              <StandStillContext.Provider value={true}>
                <OpenTask
                  idOrKey={openKey}
                  isDrawer
                  onOpenForm={setForm}
                  onDeleted={(task) => setOpenKey(task.parent?.key ?? "")}
                />
              </StandStillContext.Provider>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
