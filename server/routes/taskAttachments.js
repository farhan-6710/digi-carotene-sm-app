import { Router } from "express";

import { deleteTaskAttachment, getAttachmentLink } from "../controllers/taskAttachmentsController";
import { checkId } from "../lib/checkId";

// Addresses for one file, under /task-attachments. Adding one is POST /tasks/:id/attachments
const router = Router();
router.param("id", checkId);

router.get("/:id/link", getAttachmentLink);
router.delete("/:id", deleteTaskAttachment);

export default router;
