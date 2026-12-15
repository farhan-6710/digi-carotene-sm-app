import { QuickAddChips } from "@/features/tasks-management/components/QuickAddChips";
import { TaskProjectSelect } from "@/features/tasks-management/components/TaskProjectSelect";
import type { QuickAddDialogProps } from "@/features/tasks-management/types/quickAdd";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";

export function QuickAddDialog(props: QuickAddDialogProps) {
  const { parsed, text } = props;
  const preview = parsed.ok ? (
    <QuickAddChips parsed={parsed.value} assigneeNames={props.assigneeNames} problems={props.problems} isPast={props.isPast} />
  ) : (
    <p className="text-xs text-destructive">{parsed.error}</p>
  );

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Quick add</DialogTitle>
          <DialogDescription>
            Write it in one line: <code>Menu design @Sriram tomorrow 5pm !high #design</code>
          </DialogDescription>
        </DialogHeader>
        <Input
          autoFocus
          aria-label="Task"
          value={text}
          placeholder="What needs doing?"
          onChange={(event) => props.onTextChange(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && props.onSubmit()}
        />
        {text.trim() ? preview : null}
        <TaskProjectSelect value={props.projectKey} onChange={({ projectKey }) => props.onProjectChange(projectKey)} preload />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => props.onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={!props.canSubmit} onClick={props.onSubmit}>
            Create task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
