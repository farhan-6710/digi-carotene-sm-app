import { Router } from "express";

import { createLeadSavedView, deleteLeadSavedView, getLeadSavedViews } from "../controllers/leadSavedViewsController";
import { checkId } from "../lib/checkId";

// Addresses for the saved views of the lead list, under /lead-saved-views
const router = Router();
router.param("id", checkId);

router.get("/", getLeadSavedViews);
router.post("/", createLeadSavedView);
router.delete("/:id", deleteLeadSavedView);

export default router;
