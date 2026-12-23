import { Router } from "express";

import { getTodaysPlans, getTodaysPosts, getTodaysShoots } from "../controllers/todayController";

// Addresses for the tab Today of Home, under /today
const router = Router();

router.get("/posts", getTodaysPosts);
router.get("/plans", getTodaysPlans);
router.get("/shoots", getTodaysShoots);

export default router;
