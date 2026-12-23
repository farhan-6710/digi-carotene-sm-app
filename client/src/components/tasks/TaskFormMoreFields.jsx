import { MoreDetails } from "@/components/leads/MoreDetails";
import { TaskPeopleSelect } from "@/components/tasks/TaskPeopleSelect";
import { TaskTypeSelect } from "@/components/tasks/TaskTypeSelect";
import { Switch } from "@/components/ui/switch";
import { TASK_FIELD_LABEL_CLASS } from "@/constants/tasks/taskForm";

// The seldom needed fields of a task: followers, type and if the client sees it. Open when editing
export function TaskFormMoreFields({ values, projectMemberIds, onFieldChange, disabled, isEditing }) {
  return (
    <MoreDetails isOpen={isEditing}>
      <TaskPeopleSelect
        label="Followers, who only watch it"
        value={values.followerKeys}
        onChange={(keys) => onFieldChange("followerKeys", keys)}
        allowedMemberIds={projectMemberIds}
        excludeKeys={values.assigneeKeys}
        disabled={disabled}
      />
      <div className="space-y-2">
        <p className={TASK_FIELD_LABEL_CLASS}>Type</p>
        <TaskTypeSelect value={values.type} onChange={(type) => onFieldChange("type", type)} disabled={disabled} />
      </div>
      <label className="flex items-center justify-between gap-4">
        <span>
          Visible to client
          <span className="block text-xs text-muted-foreground">The client sees the task, its subtasks and comments.</span>
        </span>
        <Switch
          checked={values.clientVisible}
          onCheckedChange={(checked) => onFieldChange("clientVisible", checked)}
          disabled={disabled}
        />
      </label>
    </MoreDetails>
  );
}
