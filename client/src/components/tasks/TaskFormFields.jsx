import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { TaskPeopleSelect } from "@/components/tasks/TaskPeopleSelect";
import { TaskPrioritySelect } from "@/components/tasks/TaskPrioritySelect";
import { TaskProjectSelect } from "@/components/tasks/TaskProjectSelect";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { TASK_FIELD_LABEL_CLASS } from "@/constants/tasks/taskForm";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { encodeTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";

// The fields every task needs: what, for which project, who and until when.
// projectMemberIds: who can be assigned, null while no project is chosen
export function TaskFormFields({ values, projectMemberIds, onFieldChange, disabled }) {
  const { teamMemberId } = useAuth();
  const myKey = encodeTaskAssignee("team", teamMemberId);
  const canAssignMe = Boolean(projectMemberIds?.includes(teamMemberId)) && !values.assigneeKeys.includes(myKey);

  return (
    <>
      <label className={TASK_FIELD_LABEL_CLASS}>
        What needs to be done? *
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
          placeholder="What the person needs to know"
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
          label="Who does it? *"
          value={values.assigneeKeys}
          onChange={(keys) => onFieldChange("assigneeKeys", keys)}
          allowedMemberIds={projectMemberIds}
          disabled={disabled}
        />
        {canAssignMe ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onFieldChange("assigneeKeys", [...values.assigneeKeys, myKey])}
          >
            Assign to me
          </Button>
        ) : null}
      </div>
      <PostDateTimePicker
        label="Due *"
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
