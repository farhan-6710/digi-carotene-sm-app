import { TASK_VIEW_LABELS, TASK_VIEWS } from "@/features/tasks-management/constants/taskBoard";
import type { TasksViewSwitchProps } from "@/features/tasks-management/types/taskBoard";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function TasksViewSwitch({ value, onChange }: TasksViewSwitchProps) {
  return (
    <SegmentedControl
      label="View"
      items={TASK_VIEWS.map((id) => ({ id, label: TASK_VIEW_LABELS[id] }))}
      value={value}
      onChange={onChange}
    />
  );
}
