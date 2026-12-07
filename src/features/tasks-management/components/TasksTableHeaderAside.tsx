import { TaskTabFilter } from "@/features/tasks-management/components/TaskTabFilter";
import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import { DirectoryBulkDeleteBar } from "@/shared/components/DirectoryBulkDeleteBar";

type TasksTableHeaderAsideProps = {
  canDelete: boolean;
  selectedCount: number;
  isDeleting: boolean;
  isLoading: boolean;
  tab: TaskTabId;
  onTabChange: (tab: TaskTabId) => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void;
};

export function TasksTableHeaderAside({
  canDelete,
  selectedCount,
  isDeleting,
  isLoading,
  tab,
  onTabChange,
  onClearSelection,
  onBulkDelete,
}: TasksTableHeaderAsideProps) {
  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
      {canDelete && onClearSelection && onBulkDelete ? (
        <DirectoryBulkDeleteBar
          selectedCount={selectedCount}
          singularLabel="task"
          pluralLabel="tasks"
          isDeleting={isDeleting}
          onClear={onClearSelection}
          onConfirmDelete={onBulkDelete}
        />
      ) : null}
      <TaskTabFilter value={tab} onChange={onTabChange} disabled={isLoading} />
    </div>
  );
}
