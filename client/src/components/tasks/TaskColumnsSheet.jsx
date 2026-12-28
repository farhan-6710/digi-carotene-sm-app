import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { TASK_COLUMN_CHOOSER_OPTIONS } from "@/constants/tasks/taskColumns";
import { withTitleColumn } from "@/utils/tasks/taskListLayout";

// The columns of the task list. The title always shows
export function TaskColumnsSheet({ columnIds, onChange, onClose }) {
  const toggle = (column) =>
    onChange(withTitleColumn(columnIds.includes(column) ? columnIds.filter((id) => id !== column) : [...columnIds, column]));

  return (
    <Sheet open onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Choose columns</SheetTitle>
          <SheetDescription>Pick what you want to see about each task. This only changes the list on this device.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {TASK_COLUMN_CHOOSER_OPTIONS.map(({ value, label }) => (
            <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 hover:bg-muted">
              <Checkbox checked={columnIds.includes(value)} onCheckedChange={() => toggle(value)} />
              {label}
            </label>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
