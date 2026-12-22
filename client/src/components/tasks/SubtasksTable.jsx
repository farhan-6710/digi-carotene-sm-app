import { Plus } from "lucide-react";

import { SubtasksTableRow } from "@/components/tasks/SubtasksTableRow";
import { subtasksDirectoryConfig } from "@/constants/tasks/subtasksDirectory";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";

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
      title={subtasksDirectoryConfig.title}
      description={subtasksDirectoryConfig.description}
      gridClass={subtasksDirectoryConfig.gridClass}
      columns={subtasksDirectoryConfig.columns}
      emptyMessage={subtasksDirectoryConfig.emptyMessage}
      isLoading={isLoading}
      isEmpty={subtasks.length === 0}
      headerAside={
        canAdd ? (
          <Button
            type="button"
            onClick={onAddSubtask}
            className="w-full sm:w-auto"
            disabled={isLoading}
          >
            <Plus className="mr-2 size-4" />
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
