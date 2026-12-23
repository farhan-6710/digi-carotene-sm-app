import { Router } from "express";

import { getTodaysPlans, getTodaysPosts, getTodaysShoots } from "../controllers/todayController";

// Addresses for the Today page, under /today
const router = Router();

router.get("/posts", getTodaysPosts);
router.get("/plans", getTodaysPlans);
router.get("/shoots", getTodaysShoots);

export default router;
