import { TaskPanel } from "@/components/tasks/TaskPanel";
import { Button } from "@/components/ui/button";

// What the person who does the task needs to know. onEdit: opens the form, for who may write it
export function TaskDescription({ description, canEdit, onEdit }) {
  if (!description && !canEdit) return null;

  return (
    <TaskPanel title="Description">
      {description ? (
        <p className="whitespace-pre-wrap wrap-anywhere">{description}</p>
      ) : (
        <p className="text-muted-foreground">
          Nothing written yet.{" "}
          <Button type="button" variant="link" size="inline" onClick={onEdit}>
            Add a description
          </Button>
        </p>
      )}
    </TaskPanel>
  );
}
