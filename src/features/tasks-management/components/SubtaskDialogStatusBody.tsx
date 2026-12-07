import { TaskStatusSelect } from "@/features/tasks-management/components/TaskStatusSelect";
import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";

type Props = {
  values: SubtaskFormValues;
  isSaving: boolean;
  onFieldChange: <K extends keyof SubtaskFormValues>(
    field: K,
    value: SubtaskFormValues[K],
  ) => void;
};

export function SubtaskDialogStatusBody({
  values,
  isSaving,
  onFieldChange,
}: Props) {
  return (
    <>
      <div>
        <p className="text-sm font-medium text-foreground">{values.title}</p>
        {values.description ? (
          <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
            {values.description}
          </p>
        ) : null}
      </div>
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
    </>
  );
}
