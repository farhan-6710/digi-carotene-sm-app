import { Router } from "express";

import { getMyTasks, getNeedsAttention } from "../controllers/myTasksController";
import { updateTasksInBulk } from "../controllers/taskBulkController";
import { createChecklistItem, getChecklist } from "../controllers/taskChecklistController";
import { copyTask } from "../controllers/taskCopyController";
import { addTaskDependency, getTaskDependencies } from "../controllers/taskDependenciesController";
import {
  findTasksByKey, getClientTasks, getSubtasks, getTask, getTaskActivity,
} from "../controllers/taskPageController";
import { createSubtask, createTask, deleteTask, deleteTasks, updateTask } from "../controllers/taskSaveController";
import { searchTasks } from "../controllers/taskSearchController";
import { updateTaskDue, updateTaskStatus } from "../controllers/taskStatusController";
import { getTasks } from "../controllers/tasksController";
import { checkId } from "../lib/checkId";

// Addresses for tasks, under /tasks. A subtask is a task too, so /:id also works for one. Fixed words come before an :id
const router = Router();
router.param("id", checkId);

router.get("/", getTasks);
router.post("/", createTask);
router.delete("/", deleteTasks);
router.get("/mine", getMyTasks);
router.get("/needs-attention", getNeedsAttention);
router.get("/client", getClientTasks);
router.get("/search", searchTasks);
router.post("/by-key", findTasksByKey);
router.put("/bulk", updateTasksInBulk);
// A key such as DC-12 works here too
router.get("/:idOrKey", getTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
router.put("/:id/status", updateTaskStatus);
router.put("/:id/due", updateTaskDue);
router.post("/:id/copy", copyTask);
router.get("/:id/subtasks", getSubtasks);
router.post("/:id/subtasks", createSubtask);
router.get("/:id/activity", getTaskActivity);
router.get("/:id/checklist", getChecklist);
router.post("/:id/checklist", createChecklistItem);
router.get("/:id/dependencies", getTaskDependencies);
router.post("/:id/dependencies", addTaskDependency);

export default router;
