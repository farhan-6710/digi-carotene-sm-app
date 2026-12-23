import { Router } from "express";

import { deleteLeadNote, updateLeadNote } from "../controllers/leadNotesController";
import { checkId } from "../lib/checkId";

// Addresses for one note on a lead, under /lead-notes. Adding one is POST /leads/:id/notes
const router = Router();
router.param("id", checkId);

router.put("/:id", updateLeadNote);
router.delete("/:id", deleteLeadNote);

export default router;
