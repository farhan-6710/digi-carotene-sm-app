import type { TaskSortId } from "@/features/tasks-management/constants/taskSort";
import type { TaskViewId } from "@/features/tasks-management/constants/taskBoard";
import type { useTaskListLayout } from "@/features/tasks-management/hooks/useTaskListLayout";
import type { useTaskSavedViews } from "@/features/tasks-management/hooks/useTaskSavedViews";

export type TaskSavedView = {
  id: string;
  name: string;
  /** The page's URL query string. */
  query: string;
  shared: boolean;
  team_member_id: string;
};

export type TaskSystemView = { id: string; name: string; query: string };

export type TaskSavedViewsMenuProps = {
  views: TaskSavedView[];
  /** Who is signed in, to tell own views from shared ones. */
  teamMemberId: string | null;
  canDeleteShared: boolean;
  isSaving: boolean;
  onApply: (query: string) => void;
  onSave: (name: string, shared: boolean) => Promise<boolean>;
  onDelete: (view: TaskSavedView) => Promise<boolean>;
};

export type TaskSaveViewDialogProps = {
  open: boolean;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, shared: boolean) => Promise<boolean>;
};

export type TasksViewBarProps = {
  view: TaskViewId;
  onViewChange: (view: TaskViewId) => void;
  sort: TaskSortId;
  onSortChange: (sort: TaskSortId) => void;
  savedViews: ReturnType<typeof useTaskSavedViews>;
  layout: ReturnType<typeof useTaskListLayout>;
};
