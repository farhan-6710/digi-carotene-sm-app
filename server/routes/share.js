import { Router } from "express";

import { getSharedPlan, getSharedProject } from "../controllers/sharedPagesController";
import { shareLimit } from "../lib/rateLimits";

// Addresses for guests with a share link, under /share. They need no login
const router = Router();

router.use(shareLimit);

router.get("/projects/:token", getSharedProject);
router.get("/plans/:token", getSharedPlan);

export default router;
