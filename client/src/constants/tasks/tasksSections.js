import { ALL_TASKS_PATH, TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";

export const TASKS_TAB_ITEMS = [
  { id: "my", label: "My Tasks", to: TASKS_MANAGEMENT_PATH },
  { id: "all", label: "All tasks", to: ALL_TASKS_PATH },
];
