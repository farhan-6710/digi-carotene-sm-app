import { Router } from "express";

import { getSalesOverview } from "../controllers/salesOverviewController";

// The address for the CRM overview, under /sales-overview
const router = Router();

router.get("/", getSalesOverview);

export default router;
