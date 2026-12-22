import { TaskAssigneesSelect } from "@/components/tasks/TaskAssigneesSelect";
import { TaskFollowersSelect } from "@/components/tasks/TaskFollowersSelect";
import { TaskDialogMetaFields } from "@/components/tasks/TaskDialogMetaFields";
import { TaskProjectSelect } from "@/components/tasks/TaskProjectSelect";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { encodeTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";
import { Button } from "@/components/ui/button";

// The fields of a task. projectMemberIds: who can be assigned, null while no project is chosen
export function TaskDialogFields({ isSaving, values, projectMemberIds, onFieldChange }) {
  const { teamMemberId } = useAuth();
  const myselfKey = teamMemberId ? encodeTaskAssignee("team", teamMemberId) : null;
  const canAssignMyself = Boolean(projectMemberIds?.includes(teamMemberId));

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
            onChange={(projectKey) => onFieldChange("projectKey", projectKey)}
            disabled={isSaving}
          />
        </div>
      </label>

      <div className="space-y-2">
        <TaskAssigneesSelect
          value={values.assigneeKeys}
          onChange={(keys) => onFieldChange("assigneeKeys", keys)}
          allowedMemberIds={projectMemberIds}
          disabled={isSaving}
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

      <TaskFollowersSelect
        value={values.followerKeys}
        onChange={(keys) => onFieldChange("followerKeys", keys)}
        allowedMemberIds={projectMemberIds}
        excludeKeys={values.assigneeKeys}
        disabled={isSaving}
      />

      <TaskDialogMetaFields
        isSaving={isSaving}
        values={values}
        onFieldChange={onFieldChange}
      />
    </div>
  );
}
