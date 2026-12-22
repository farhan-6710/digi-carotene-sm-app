import { Router } from "express";

import { getMyTasks, getNeedsAttention } from "../controllers/myTasksController";
import { updateTasksInBulk } from "../controllers/taskBulkController";
import { copyTask } from "../controllers/taskCopyController";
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
router.get("/search", searchTasks);
router.put("/bulk", updateTasksInBulk);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
router.put("/:id/status", updateTaskStatus);
router.put("/:id/due", updateTaskDue);
router.post("/:id/copy", copyTask);
router.post("/:id/subtasks", createSubtask);

export default router;
