import { TASK_VIEW_LABELS, TASK_VIEWS } from "@/features/tasks-management/constants/taskBoard";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function TasksViewSwitch({ value, onChange }) {
  return (
    <SegmentedControl
      label="View"
      items={TASK_VIEWS.map((id) => ({ id, label: TASK_VIEW_LABELS[id] }))}
      value={value}
      onChange={onChange}
    />
  );
}
