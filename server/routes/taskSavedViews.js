import { Router } from "express";

import { createTaskSavedView, deleteTaskSavedView, getTaskSavedViews } from "../controllers/taskSavedViewsController";
import { checkId } from "../lib/checkId";

// Addresses for the saved views of the task list, under /task-saved-views
const router = Router();
router.param("id", checkId);

router.get("/", getTaskSavedViews);
router.post("/", createTaskSavedView);
router.delete("/:id", deleteTaskSavedView);

export default router;
