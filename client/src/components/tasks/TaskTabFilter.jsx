import { TASK_TAB_LABELS, TASK_TABS } from "@/constants/tasks/taskTabs";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

export function TaskTabFilter({ value, onChange, disabled = false }) {
  const items = TASK_TABS.map((tab) => ({ id: tab, label: TASK_TAB_LABELS[tab], disabled }));
  return <SegmentedControl label="Tasks" items={items} value={value} onChange={onChange} />;
}
