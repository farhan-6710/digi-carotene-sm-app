import { PageTabs } from "@/components/shared/PageTabs";
import { ALL_TASKS_PATH, TASKS_PATH, TODOS_PATH } from "@/constants/routes/tasksRoutes";

const TABS = [
  { id: "my", label: "My tasks", to: TASKS_PATH },
  { id: "all", label: "All tasks", to: ALL_TASKS_PATH },
  { id: "todos", label: "My to-dos", to: TODOS_PATH },
];

// The tabs above the task pages
export function TasksTabs({ activeId }) {
  return <PageTabs label="Task views" items={TABS} activeId={activeId} />;
}
