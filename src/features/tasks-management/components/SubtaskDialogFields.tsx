import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { TaskAssigneesSelect } from "@/features/tasks-management/components/TaskAssigneesSelect";
import { TaskPrioritySelect } from "@/features/tasks-management/components/TaskPrioritySelect";
import { TaskStatusSelect } from "@/features/tasks-management/components/TaskStatusSelect";
import type { SubtaskDialogFieldsProps } from "@/features/tasks-management/types/taskDialogFields";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function SubtaskDialogFields({
  open,
  isEditing,
  isSaving,
  values,
  allowedMemberIds,
  allowedClientIds,
  myselfKey,
  canAssignMyself,
  onFieldChange,
}: SubtaskDialogFieldsProps) {
  return (
    <>
      <label className="block text-xs font-semibold text-muted-foreground">
        Title
        <input
          value={values.title}
          onChange={(e) => onFieldChange("title", e.target.value)}
          className={cn(formFieldClassName, "mt-2")}
          placeholder="Subtask title"
          disabled={isSaving}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Description
        <textarea
          value={values.description}
          onChange={(e) => onFieldChange("description", e.target.value)}
          className={cn(formFieldClassName, "mt-2 min-h-20 resize-y")}
          placeholder="What does this subtask require?"
          disabled={isSaving}
        />
      </label>

      <div className="space-y-2">
        <TaskAssigneesSelect
          value={values.assigneeKeys}
          onChange={(keys) => onFieldChange("assigneeKeys", keys)}
          allowedMemberIds={allowedMemberIds}
          allowedClientIds={allowedClientIds}
          disabled={isSaving}
          preload={open}
        />
        {myselfKey ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              isSaving ||
              !canAssignMyself ||
              values.assigneeKeys.includes(myselfKey)
            }
            onClick={() =>
              onFieldChange("assigneeKeys", [...values.assigneeKeys, myselfKey])
            }
          >
            Assign myself
          </Button>
        ) : null}
      </div>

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
