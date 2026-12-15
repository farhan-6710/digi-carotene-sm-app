import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { TaskTypeSelect } from "@/features/tasks-management/components/TaskTypeSelect";
import { TaskPrioritySelect } from "@/features/tasks-management/components/TaskPrioritySelect";
import type { TaskDialogFieldsProps } from "@/features/tasks-management/types/taskDialogFields";
import { Switch } from "@/shared/ui/switch";

type Props = Pick<
  TaskDialogFieldsProps,
  "isSaving" | "values" | "onFieldChange"
>;

export function TaskDialogMetaFields({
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

      <label className="block text-xs font-semibold text-muted-foreground">
        Type
        <div className="mt-2">
          <TaskTypeSelect value={values.type} onChange={(type) => onFieldChange("type", type)} disabled={isSaving} />
        </div>
      </label>

      <PostDateTimePicker
        label="ETA"
        value={values.eta}
        onChange={(eta) => onFieldChange("eta", eta)}
        required
        disabled={isSaving}
      />

      <label className="flex items-center justify-between gap-4 text-xs font-semibold text-muted-foreground">
        Visible to client
        <Switch
          checked={values.clientVisible}
          onCheckedChange={(checked) => onFieldChange("clientVisible", checked)}
          disabled={isSaving}
        />
      </label>
    </>
  );
}
