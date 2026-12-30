import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { TaskPeopleSelect } from "@/components/tasks/form/TaskPeopleSelect";
import { TaskPrioritySelect } from "@/components/tasks/form/TaskPrioritySelect";
import { TaskProjectSelect } from "@/components/tasks/form/TaskProjectSelect";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { TASK_FIELD_LABEL_CLASS } from "@/constants/tasks/taskForm";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";

// The fields every task needs: what, for which project, who and until when.
// projectMemberIds: who can be assigned, null while no project is chosen
export function TaskFormFields({ values, projectMemberIds, onFieldChange, disabled }) {
  const { teamMemberId } = useAuth();
  const canAssignMe = Boolean(projectMemberIds?.includes(teamMemberId)) && !values.assigneeIds.includes(teamMemberId);

  return (
    <>
      <label className={TASK_FIELD_LABEL_CLASS}>
        Task name *
        <input
          value={values.title}
          onChange={(event) => onFieldChange("title", event.target.value)}
          placeholder="Design the festival menu"
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
      <label className={TASK_FIELD_LABEL_CLASS}>
        Description
        <textarea
          value={values.description}
          onChange={(event) => onFieldChange("description", event.target.value)}
          placeholder="Add details about this task"
          disabled={disabled}
          className={cn(formFieldClassName, "min-h-20 resize-y")}
        />
      </label>
      <div className="space-y-2">
        <p className={TASK_FIELD_LABEL_CLASS}>Project *</p>
        <TaskProjectSelect
          value={values.projectKey}
          onChange={(projectKey) => onFieldChange("projectKey", projectKey)}
          disabled={disabled}
        />
      </div>
      <div className="space-y-2">
        <TaskPeopleSelect
          label="Assign to *"
          value={values.assigneeIds}
          onChange={(ids) => onFieldChange("assigneeIds", ids)}
          allowedMemberIds={projectMemberIds}
          disabled={disabled}
        />
        {canAssignMe ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onFieldChange("assigneeIds", [...values.assigneeIds, teamMemberId])}
          >
            Assign to me
          </Button>
        ) : null}
      </div>
      <PostDateTimePicker
        label="Due date *"
        value={values.eta}
        onChange={(due) => onFieldChange("eta", due)}
        required
        disabled={disabled}
      />
      <div className="space-y-2">
        <p className={TASK_FIELD_LABEL_CLASS}>Priority</p>
        <TaskPrioritySelect
          value={values.priority}
          onChange={(priority) => onFieldChange("priority", priority)}
          disabled={disabled}
        />
      </div>
    </>
  );
}
