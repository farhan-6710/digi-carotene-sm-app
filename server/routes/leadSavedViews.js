import { Router } from "express";

import { createSavedView, deleteSavedView, getSavedViews } from "../controllers/leadSavedViewsController";
import { checkId } from "../lib/checkId";

// Addresses for the saved views of the lead list, under /crm-saved-views
const router = Router();
router.param("id", checkId);

router.get("/", getSavedViews);
router.post("/", createSavedView);
router.delete("/:id", deleteSavedView);

export default router;
