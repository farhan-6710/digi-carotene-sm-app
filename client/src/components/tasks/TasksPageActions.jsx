import { Plus } from "lucide-react";

import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { TasksQuickAddBar } from "@/components/tasks/TasksQuickAddBar";
import { Button } from "@/components/ui/button";

// The top right of the task pages: the dates and, for those who may add tasks, quick add and "Add task"
export function TasksPageActions({ dateFilterProps, projectKey, onAddTask }) {
  return (
    <>
      <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
        <DateFilters {...dateFilterProps} />
      </TableFilters>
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
