/** `list` is the default and stays out of the URL. */
export const TASK_VIEWS = ["list", "board"] as const;
export type TaskViewId = (typeof TASK_VIEWS)[number];
export const TASK_VIEW_PARAM = "view";
export const DEFAULT_TASK_VIEW: TaskViewId = "list";
export const TASK_VIEW_LABELS: Record<TaskViewId, string> = { list: "List", board: "Board" };

export const TASK_BOARD_CARD_ESTIMATE_PX = 120;
export const TASK_BOARD_DRAG_TYPE = "text/plain";
