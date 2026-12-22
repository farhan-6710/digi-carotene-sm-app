import { TASKS_TAB_ITEMS } from "@/constants/tasks/tasksSections";
import { UnderlineTabs } from "@/components/shared/UnderlineTabs";

export function TasksTabs({ activeId }) {
  return <UnderlineTabs label="Task views" items={TASKS_TAB_ITEMS} activeId={activeId} />;
}
