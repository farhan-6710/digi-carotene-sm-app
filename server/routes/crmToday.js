import { Router } from "express";

import { getToday } from "../controllers/crmTodayController";

// The address for the CRM Today page, under /crm-today
const router = Router();

router.get("/", getToday);

export default router;
