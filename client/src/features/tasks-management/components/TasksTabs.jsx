import { TASKS_TAB_ITEMS } from "@/features/tasks-management/constants/tasksSections";
import { UnderlineTabs } from "@/shared/components/UnderlineTabs";

export function TasksTabs({ activeId }) {
  return <UnderlineTabs label="Task views" items={TASKS_TAB_ITEMS} activeId={activeId} />;
}
