import { TASK_TAB_LABELS, TASK_TABS } from "@/features/tasks-management/constants/taskTabs";
import type { TaskTabFilterProps } from "@/features/tasks-management/types/taskFilters";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function TaskTabFilter({ value, onChange, disabled = false }: TaskTabFilterProps) {
  const items = TASK_TABS.map((tab) => ({ id: tab, label: TASK_TAB_LABELS[tab], disabled }));
  return <SegmentedControl label="Tasks" items={items} value={value} onChange={onChange} />;
}
