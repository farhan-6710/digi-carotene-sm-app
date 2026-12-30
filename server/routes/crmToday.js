import { Router } from "express";

import { getFollowUps } from "../controllers/leadFollowUpsController";

// The address for the Follow-ups page, under /crm-today
const router = Router();

router.get("/", getFollowUps);

export default router;
