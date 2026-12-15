import { Plus } from "lucide-react";
import { useEffect } from "react";

import { QuickAddDialog } from "@/features/tasks-management/components/QuickAddDialog";
import { QUICK_ADD_OPEN_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { QUICK_ADD_HOTKEYS } from "@/features/tasks-management/constants/quickAdd";
import { TYPING_SELECTOR } from "@/features/tasks-management/constants/taskDrawer";
import { useQuickAdd } from "@/features/tasks-management/hooks/useQuickAdd";
import type { QuickAddOpenDetail } from "@/features/tasks-management/types/quickAdd";
import { Button } from "@/shared/ui/button";

/** Header button, and Q or C anywhere that is not a text field. */
export function QuickAdd() {
  const quickAdd = useQuickAdd();
  const { open, setOpen, openWith } = quickAdd;

  useEffect(() => {
    const onOpen = (event: Event) => {
      const { text, projectKey } = (event as CustomEvent<QuickAddOpenDetail>).detail;
      openWith(text, projectKey);
    };
    window.addEventListener(QUICK_ADD_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(QUICK_ADD_OPEN_EVENT, onOpen);
  }, [openWith]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (open || event.metaKey || event.ctrlKey || event.altKey) return;
      if (!QUICK_ADD_HOTKEYS.includes(event.key.toLowerCase())) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  return (
    <>
      <Button type="button" size="icon" aria-label="Quick add task (Q)" title="Quick add task (Q)" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden="true" />
      </Button>
      <QuickAddDialog
        open={open}
        text={quickAdd.text}
        projectKey={quickAdd.projectKey}
        parsed={quickAdd.parsed}
        assigneeNames={quickAdd.assigneeNames}
        problems={quickAdd.problems}
        isPast={quickAdd.isPast}
        canSubmit={quickAdd.canSubmit}
        onOpenChange={setOpen}
        onTextChange={quickAdd.setText}
        onProjectChange={quickAdd.setProjectKey}
        onSubmit={quickAdd.submit}
      />
    </>
  );
}
