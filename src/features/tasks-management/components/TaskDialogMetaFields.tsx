import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { TaskPrioritySelect } from "@/features/tasks-management/components/TaskPrioritySelect";
import { TaskStatusSelect } from "@/features/tasks-management/components/TaskStatusSelect";
import type { TaskDialogFieldsProps } from "@/features/tasks-management/types/taskDialogFields";

type Props = Pick<
  TaskDialogFieldsProps,
  "isEditing" | "isSaving" | "values" | "onFieldChange"
>;

export function TaskDialogMetaFields({
  isEditing,
  isSaving,
  values,
  onFieldChange,
}: Props) {
  return (
    <>
      <label className="block text-xs font-semibold text-muted-foreground">
        Priority
        <div className="mt-2">
          <TaskPrioritySelect
            value={values.priority}
            onChange={(priority) => onFieldChange("priority", priority)}
            disabled={isSaving}
          />
        </div>
      </label>

      <PostDateTimePicker
        label="ETA"
        value={values.eta}
        onChange={(eta) => onFieldChange("eta", eta)}
        required
        disabled={isSaving}
      />

      {isEditing ? (
        <label className="block text-xs font-semibold text-muted-foreground">
          Status
          <div className="mt-2">
            <TaskStatusSelect
              value={values.status}
              onChange={(status) => onFieldChange("status", status)}
              disabled={isSaving}
            />
          </div>
        </label>
      ) : null}
    </>
  );
}
