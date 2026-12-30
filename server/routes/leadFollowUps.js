import { Router } from "express";

import { getFollowUps, rescheduleFollowUp } from "../controllers/leadFollowUpsController";
import { checkId } from "../lib/checkId";

// Addresses for the Follow-ups page, under /lead-follow-ups
const router = Router();
router.param("id", checkId);

router.get("/", getFollowUps);
router.put("/:id", rescheduleFollowUp);

export default router;
