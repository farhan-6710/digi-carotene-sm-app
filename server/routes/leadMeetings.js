import { Router } from "express";

import { getLeadMeetings } from "../controllers/leadActivitiesController";

// The address for the CRM Meetings page, under /lead-meetings
const router = Router();

router.get("/", getLeadMeetings);

export default router;
