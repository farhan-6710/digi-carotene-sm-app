import { Router } from "express";

import {
  deleteChecklistItem,
  turnItemIntoSubtask,
  updateChecklistItem,
  updateChecklistOrder,
} from "../controllers/taskChecklistController";
import { checkId } from "../lib/checkId";

// Addresses for one checklist item, under /task-checklist-items. Adding one is POST /tasks/:id/checklist
const router = Router();
router.param("id", checkId);

// "order" is a fixed word, so it comes before :id
router.put("/order", updateChecklistOrder);
router.put("/:id", updateChecklistItem);
router.delete("/:id", deleteChecklistItem);
router.post("/:id/subtask", turnItemIntoSubtask);

export default router;
