import { Router } from "express";

import {
  checkKind,
  deleteLeadActivity,
  getLeadActivities,
  updateLeadActivityStatus,
} from "../controllers/leadActivitiesController";
import { checkId } from "../lib/checkId";

// Addresses for what happens on a lead, under /lead-activities.
// The kind is call, meeting, task, follow_up or attachment
const router = Router();
router.param("kind", checkKind);
router.param("id", checkId);

router.get("/", getLeadActivities);
router.put("/:kind/:id/status", updateLeadActivityStatus);
router.delete("/:kind/:id", deleteLeadActivity);

export default router;
