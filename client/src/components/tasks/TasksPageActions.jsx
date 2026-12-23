import { Plus } from "lucide-react";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TasksQuickAddBar } from "@/components/tasks/TasksQuickAddBar";
import { Button } from "@/components/ui/button";

// The top right of the task pages: the dates and, for those who may add tasks, quick add and "Add task"
export function TasksPageActions({ periodProps, projectKey, onAddTask }) {
  return (
    <>
      <PeriodPicker {...periodProps} />
      {onAddTask ? (
        <>
          <TasksQuickAddBar projectKey={projectKey} />
          <Button onClick={onAddTask}>
            <Plus aria-hidden="true" />
            Add task
          </Button>
        </>
      ) : null}
    </>
  );
}
