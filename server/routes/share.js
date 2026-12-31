import { Router } from "express";

import { getIntakeForm, sendIntakeForm } from "../controllers/intakeFormController";
import { getSharedPlan, getSharedProject } from "../controllers/sharedPagesController";
import { formLimit, shareLimit } from "../lib/rateLimits";

// Addresses for guests with a link, under /share. They need no login
const router = Router();

router.use(shareLimit);

router.get("/projects/:token", getSharedProject);
router.get("/plans/:token", getSharedPlan);
router.get("/forms/:token", getIntakeForm);
router.post("/forms/:token", formLimit, sendIntakeForm);

export default router;
