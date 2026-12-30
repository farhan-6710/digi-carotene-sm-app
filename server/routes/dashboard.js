import { Router } from "express";

import { getTodaysPlans, getTodaysPosts, getTodaysShoots } from "../controllers/dashboardController";

// Addresses for the Dashboard, under /dashboard
const router = Router();

router.get("/posts", getTodaysPosts);
router.get("/plans", getTodaysPlans);
router.get("/shoots", getTodaysShoots);

export default router;
