import { TASKS_TAB_ITEMS } from "@/features/tasks-management/constants/tasksSections";
import type { TasksTabsProps } from "@/features/tasks-management/types/myTasks";
import { UnderlineTabs } from "@/shared/components/UnderlineTabs";

export function TasksTabs({ activeId }: TasksTabsProps) {
  return <UnderlineTabs label="Task views" items={TASKS_TAB_ITEMS} activeId={activeId} />;
}
