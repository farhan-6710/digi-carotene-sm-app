import { TASK_VIEW_LABELS, TASK_VIEWS } from "@/constants/tasks/taskBoard";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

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
