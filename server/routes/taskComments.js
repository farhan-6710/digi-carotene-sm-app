import { Router } from "express";

import { deleteTaskComment, updateTaskComment } from "../controllers/taskCommentsController";
import { checkId } from "../lib/checkId";

// Addresses for one comment, under /task-comments. Writing one is POST /tasks/:id/comments
const router = Router();
router.param("id", checkId);

router.put("/:id", updateTaskComment);
router.delete("/:id", deleteTaskComment);

export default router;
