import { PageTabs } from "@/components/shared/PageTabs";
import { ALL_TASKS_PATH, TASKS_PATH, TODOS_PATH } from "@/constants/routes/tasksRoutes";
import { usePermission } from "@/hooks/shared/usePermission";

const TASK_TABS = [
  { id: "my", label: "My tasks", to: TASKS_PATH },
  { id: "all", label: "All tasks", to: ALL_TASKS_PATH },
];
const TODOS_TAB = { id: "todos", label: "My to-dos", to: TODOS_PATH };

// The tabs above the task pages. Everyone has to-dos, the tasks need a role that may read them
export function TasksTabs({ activeId }) {
  const { can } = usePermission();
  const tabs = can("tasks.read") ? [...TASK_TABS, TODOS_TAB] : [TODOS_TAB];

  return <PageTabs label="Task views" items={tabs} activeId={activeId} />;
}
