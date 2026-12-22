import { Router } from "express";

import { deleteTaskDependency } from "../controllers/taskDependenciesController";
import { checkId } from "../lib/checkId";

// Addresses for one link between two tasks, under /task-dependencies. Adding one is POST /tasks/:id/dependencies
const router = Router();
router.param("id", checkId);

router.delete("/:id", deleteTaskDependency);

export default router;
