import { Pencil } from "lucide-react";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { TaskMenu } from "@/components/tasks/TaskMenu";
import { TaskTitle } from "@/components/tasks/TaskTitle";
import { Button } from "@/components/ui/button";

// The top of an open task or subtask: its key and where it belongs, then the title with Edit and More.
// quickEdit: what useQuickTaskEdit returns
export function TaskHeader({ task, isDrawer, canEdit, quickEdit, buildPath, onEdit, onDeleted }) {
  const { saving, isSaving, save } = quickEdit;

  return (
    <header className="space-y-1.5">
      <FadeIn as="p" kind="heading" isStill={isDrawer} className="text-muted-foreground wrap-anywhere">
        {task.key} ·{" "}
        {task.parent ? (
          <>
            Subtask of{" "}
            <Link to={buildPath(task.parent)} className="text-primary hover:underline">
              {task.parent.title}
            </Link>
          </>
        ) : (
          (task.projects?.project_name ?? "No project")
        )}
      </FadeIn>
      <FadeIn kind="heading" isStill={isDrawer} className="flex items-start justify-between gap-3">
        <TaskTitle
          isDrawer={isDrawer}
          title={saving.title ?? task.title}
          canEdit={canEdit && !isSaving}
          isSaving={Boolean(saving.title)}
          onSave={(title) => save({ title }, { title: task.title })}
        />
        <div className="flex shrink-0 gap-2">
          {canEdit ? (
            <Button type="button" variant="outline" onClick={onEdit}>
              <Pencil aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Edit</span>
            </Button>
          ) : null}
          <TaskMenu task={task} canDelete={canEdit} onDeleted={onDeleted} />
        </div>
      </FadeIn>
    </header>
  );
}
