import { Router } from "express";

import { rescheduleFollowUp } from "../controllers/leadFollowUpsController";
import { checkId } from "../lib/checkId";

// The address for one follow-up, under /lead-follow-ups
const router = Router();
router.param("id", checkId);

router.put("/:id", rescheduleFollowUp);

export default router;
