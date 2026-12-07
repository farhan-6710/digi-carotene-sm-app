import type { PostDateTimeValue } from "@/features/posts-management/types/types";
import type { TeamTodoStatus, TeamTodo } from "@/features/team-dashboard/types/types";

export type TeamTodoFormValues = {
  title: string;
  description: string;
  eta: PostDateTimeValue | null;
  status: TeamTodoStatus;
};

export type TeamTodoDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: TeamTodoFormValues;
  onFieldChange: <K extends keyof TeamTodoFormValues>(
    field: K,
    value: TeamTodoFormValues[K],
  ) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type TeamTodosPanelProps = {
  /** Scroll area max-height class (e.g. dashboard card vs sheet). */
  listClassName?: string;
  /** Hide the title row when the parent already provides one (e.g. SheetHeader). */
  hideHeading?: boolean;
};

export type TeamMyTodoItemProps = {
  todo: TeamTodo;
  isSaving?: boolean;
  onEdit: (todo: TeamTodo) => void;
  onDelete: (todoId: string) => Promise<boolean>;
};

export type UseTeamTodoDialogOptions = {
  teamMemberId: string | null;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type TeamTodoListProps = {
  todos: TeamTodo[];
  isSaving: boolean;
  onEdit: (todo: TeamTodo) => void;
  onDelete: (todoId: string) => Promise<boolean>;
};

export type TeamTodosCompletedSectionProps = TeamTodoListProps & {
  open: boolean;
  onToggle: () => void;
  /** Draw a divider above (when open to-dos are listed first). */
  withDivider: boolean;
};

export type TeamTodosPanelHeaderProps = {
  hideHeading: boolean;
  canAdd: boolean;
  onAdd: () => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  isLoading: boolean;
};

export type TeamTodoDialogFieldsProps = Pick<TeamTodoDialogProps, "values" | "onFieldChange"> & {
  disabled: boolean;
};
