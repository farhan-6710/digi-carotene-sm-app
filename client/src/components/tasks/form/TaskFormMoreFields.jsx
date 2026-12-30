import { MoreDetails } from "@/components/shared/MoreDetails";
import { ComboBox } from "@/components/shared/ComboBox";
import { TaskPeopleSelect } from "@/components/tasks/form/TaskPeopleSelect";
import { Switch } from "@/components/ui/switch";
import { TASK_FIELD_LABEL_CLASS } from "@/constants/tasks/taskForm";
import { TASK_TYPE_OPTIONS } from "@/constants/tasks/taskTypes";

// The seldom needed fields of a task: followers, type and if the client sees it. Open when editing
export function TaskFormMoreFields({ values, projectMemberIds, onFieldChange, disabled, isEditing }) {
  return (
    <MoreDetails isOpen={isEditing}>
      <TaskPeopleSelect
        label="Followers"
        value={values.followerIds}
        onChange={(ids) => onFieldChange("followerIds", ids)}
        allowedMemberIds={projectMemberIds}
        excludeIds={values.assigneeIds}
        disabled={disabled}
      />
      <div className="space-y-2">
        <p className={TASK_FIELD_LABEL_CLASS}>Type</p>
        <ComboBox
          value={values.type}
          onChange={(type) => type && onFieldChange("type", type)}
          options={TASK_TYPE_OPTIONS}
          disabled={disabled}
          placeholder="Select type"
          listTitle="Select type"
          mode="value"
        />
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
