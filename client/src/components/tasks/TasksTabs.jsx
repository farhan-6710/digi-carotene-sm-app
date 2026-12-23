import { UnderlineTabs } from "@/components/shared/UnderlineTabs";
import { ALL_TASKS_PATH, TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";

const TABS = [
  { id: "my", label: "My Tasks", to: TASKS_MANAGEMENT_PATH },
  { id: "all", label: "All tasks", to: ALL_TASKS_PATH },
];

// The tabs above the task pages
export function TasksTabs({ activeId }) {
  return <UnderlineTabs label="Task views" items={TABS} activeId={activeId} />;
}
