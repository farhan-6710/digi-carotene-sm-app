import { Router } from "express";

import { deleteTaskFile, getTaskFileLinks } from "../controllers/taskFilesController";
import { checkId } from "../lib/checkId";

// Addresses for one file of a task, under /task-files. Adding one is POST /tasks/:id/files
const router = Router();
router.param("id", checkId);

router.get("/:id/links", getTaskFileLinks);
router.delete("/:id", deleteTaskFile);

export default router;
