import { FadeIn } from "@/components/shared/FadeIn";
import { TaskDetailRows } from "@/components/tasks/TaskDetailRows";
import { TaskPanel } from "@/components/tasks/TaskPanel";

// The details of a task or subtask in the client portal: the description, then the rest in two columns
export function TaskDetailCard({ heading, description, rows }) {
  return (
    <FadeIn>
      <TaskPanel title={heading}>
        <p className={description ? "whitespace-pre-wrap wrap-anywhere" : "text-muted-foreground"}>
          {description || "No description."}
        </p>
        <div className="border-t pt-3">
          <TaskDetailRows rows={rows} />
        </div>
      </TaskPanel>
    </FadeIn>
  );
}
