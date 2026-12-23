import { Plus } from "lucide-react";

import { SubtasksTableRow } from "@/components/tasks/SubtasksTableRow";
import { subtasksTable } from "@/constants/tasks/subtasksTable";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";

// The subtasks of a task as a table, with "Add Subtask"
export function SubtasksTable({
  subtasks,
  isLoading,
  canEditSubtask,
  onEditSubtask,
  canAdd,
  onAddSubtask,
  buildDetailPath,
}) {
  return (
    <DataTable
      title={subtasksTable.title}
      description={subtasksTable.description}
      gridClass={subtasksTable.gridClass}
      columns={subtasksTable.columns}
      emptyMessage={subtasksTable.emptyMessage}
      isLoading={isLoading}
      isEmpty={subtasks.length === 0}
      actions={
        canAdd ? (
          <Button
            type="button"
            size="sm"
            onClick={onAddSubtask}
            disabled={isLoading}
          >
            <Plus aria-hidden="true" />
            Add Subtask
          </Button>
        ) : null
      }
    >
      {subtasks.map((subtask) => (
        <SubtasksTableRow
          key={subtask.id}
          subtask={subtask}
          canEdit={canEditSubtask(subtask)}
          onEdit={onEditSubtask}
          detailPath={buildDetailPath?.(subtask.id)}
        />
      ))}
    </DataTable>
  );
}
