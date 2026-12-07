import { TaskAssigneesSelect } from "@/features/tasks-management/components/TaskAssigneesSelect";
import { TaskDependenciesSelect } from "@/features/tasks-management/components/TaskDependenciesSelect";
import { TaskDialogMetaFields } from "@/features/tasks-management/components/TaskDialogMetaFields";
import { TaskProjectSelect } from "@/features/tasks-management/components/TaskProjectSelect";
import type { TaskDialogFieldsProps } from "@/features/tasks-management/types/taskDialogFields";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function TaskDialogFields({
  open,
  isEditing,
  isSaving,
  values,
  projectMemberIds,
  projectClientId,
  myselfKey,
  canAssignMyself,
  onFieldChange,
}: TaskDialogFieldsProps) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      <label className="block text-xs font-semibold text-muted-foreground">
        Title
        <input
          value={values.title}
          onChange={(e) => onFieldChange("title", e.target.value)}
          className={cn(formFieldClassName, "mt-2")}
          placeholder="Task title"
          disabled={isSaving}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Description
        <textarea
          value={values.description}
          onChange={(e) => onFieldChange("description", e.target.value)}
          className={cn(formFieldClassName, "mt-2 min-h-20 resize-y")}
          placeholder="Eg:- this is a blocker in my work."
          disabled={isSaving}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Select a project
        <div className="mt-2">
          <TaskProjectSelect
            value={values.projectKey}
            onChange={({ projectKey }) => onFieldChange("projectKey", projectKey)}
            disabled={isSaving}
            preload={open}
          />
        </div>
      </label>

      <div className="space-y-2">
        <TaskAssigneesSelect
          value={values.assigneeKeys}
          onChange={(keys) => onFieldChange("assigneeKeys", keys)}
          allowedMemberIds={projectMemberIds}
          allowedClientId={projectClientId}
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

      <TaskDependenciesSelect
        value={values.dependencyKeys}
        onChange={(keys) => onFieldChange("dependencyKeys", keys)}
        allowedMemberIds={projectMemberIds}
        allowedClientId={projectClientId}
        excludeKeys={values.assigneeKeys}
        disabled={isSaving}
        preload={open}
      />

      <TaskDialogMetaFields
        isEditing={isEditing}
        isSaving={isSaving}
        values={values}
        onFieldChange={onFieldChange}
      />
    </div>
  );
}
