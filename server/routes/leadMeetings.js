import { Router } from "express";

import { getLeadMeetings } from "../controllers/leadActivitiesController";
import { updateLeadMeeting } from "../controllers/leadActivitySaveController";
import { checkId } from "../lib/checkId";
import { emailLimit } from "../lib/rateLimits";

// The addresses for the Meetings page, under /lead-meetings
const router = Router();
router.param("id", checkId);

router.get("/", getLeadMeetings);
router.put("/:id", emailLimit, updateLeadMeeting);

export default router;
