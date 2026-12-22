import { OpenTask } from "@/components/tasks/OpenTask";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useTaskDrawer } from "@/hooks/tasks/useTaskDrawer";

// The panel on the right with the task of ?task= in the address. keys: the tasks of the list behind it, for J and K
export function TaskDrawer({ keys }) {
  const { openKey, close } = useTaskDrawer(keys);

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
